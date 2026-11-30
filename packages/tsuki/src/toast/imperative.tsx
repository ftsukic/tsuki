import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { ToastContent, ToastMask } from './toast-content'
import { createToastTransition } from '../overlay/transition/presets'
import type { OverlayController, OverlayHandle } from '../overlay/controller'
import type { OverlayRegistry } from '../overlay/types'
import { useTsukiTheme } from '../theme/theme'
import type { ToastController, ToastHandle, ToastOptions, ToastService } from './types'

interface ToastRequest {
  readonly id: number
  options: ToastOptions
  animationDuration: number
  readonly listeners: Set<() => void>
  overlayHandle?: OverlayHandle
  closed: boolean
}

interface ToastServiceRegistration {
  controller: OverlayController
  getAnimationDuration: () => number
  lease: number
  pending: boolean
}

interface ToastServiceBinding {
  controller: OverlayController
  registry: OverlayRegistry
  registrations: Map<symbol, ToastServiceRegistration>
}

interface ToastServiceState {
  binding: ToastServiceBinding | null
  requests: Map<number, ToastRequest>
  nextRequestId: number
}

const serviceStates = new WeakMap<ToastService, ToastServiceState>()

function hasActiveBinding(binding: ToastServiceBinding | null): binding is ToastServiceBinding {
  return Boolean(
    binding && [...binding.registrations.values()].some((registration) => !registration.pending),
  )
}

function getActiveRegistration(state: ToastServiceState): ToastServiceRegistration | null {
  if (!hasActiveBinding(state.binding)) return null
  return (
    [...state.binding.registrations.values()]
      .filter((registration) => !registration.pending)
      .at(-1) ?? null
  )
}

function notifyRequest(request: ToastRequest) {
  request.listeners.forEach((listener) => listener())
}

function createMask(request: ToastRequest) {
  const options = request.options
  if (!options.overlay && !options.forbidClick) return undefined
  return <ToastServiceMask request={request} />
}

function closeToastRequest(request: ToastRequest) {
  if (request.closed) return
  request.closed = true
  request.overlayHandle?.close()
}

export function openToastWithController(
  controller: OverlayController,
  requests: Map<number, ToastRequest>,
  nextId: number,
  options: ToastOptions,
  animationDuration = 180,
  onRemove: (request: ToastRequest) => void = (request) => requests.delete(request.id),
): ToastHandle {
  for (const previous of requests.values()) closeToastRequest(previous)

  const request: ToastRequest = {
    id: nextId,
    options: { ...options },
    animationDuration,
    listeners: new Set(),
    closed: false,
  }
  requests.set(request.id, request)

  const resolvePosition = () => request.options.position ?? 'middle'
  try {
    request.overlayHandle = controller.open({
      content: <ImperativeToastContent request={request} />,
      mask: createMask(request),
      transition: createToastTransition(request.animationDuration, resolvePosition()),
      accessibility: { mode: 'non-modal' },
      backBehavior:
        (request.options.closeOnBack ?? request.options.forbidClick) ? 'dismiss' : 'passthrough',
      onBack:
        (request.options.closeOnBack ?? request.options.forbidClick)
          ? () => closeToastRequest(request)
          : undefined,
      onEntered: () => request.options.afterOpen?.(),
      onExited: () => {
        onRemove(request)
        request.options.afterClose?.()
      },
    })
  } catch (error) {
    requests.delete(request.id)
    throw error
  }

  return Object.freeze({
    update(patch: Partial<ToastOptions>) {
      if (request.closed || !requests.has(request.id)) return
      request.options = { ...request.options, ...patch }
      const closeOnBack = request.options.closeOnBack ?? request.options.forbidClick ?? false
      request.overlayHandle?.update({
        content: <ImperativeToastContent request={request} />,
        mask: createMask(request),
        transition: createToastTransition(request.animationDuration, resolvePosition()),
        backBehavior: closeOnBack ? 'dismiss' : 'passthrough',
        onBack: closeOnBack ? () => closeToastRequest(request) : undefined,
      })
      notifyRequest(request)
    },
    close() {
      closeToastRequest(request)
    },
  })
}

export function createBoundToastController(
  getController: () => OverlayController | null,
  requests: Map<number, ToastRequest>,
  nextId: () => number,
  canContinue: () => boolean,
  missingMessage: string,
  getAnimationDuration: () => number = () => 180,
  onRemove?: (request: ToastRequest) => void,
): ToastController {
  function show(options: ToastOptions): ToastHandle {
    const controller = canContinue() ? getController() : null
    if (!controller) throw new Error(missingMessage)
    return openToastWithController(
      controller,
      requests,
      nextId(),
      options,
      getAnimationDuration(),
      onRemove,
    )
  }

  return Object.freeze({
    show,
    loading(options: Omit<ToastOptions, 'type'>) {
      return show({ ...options, type: 'loading' })
    },
    success(options: Omit<ToastOptions, 'type'>) {
      return show({ ...options, type: 'success' })
    },
    fail(options: Omit<ToastOptions, 'type'>) {
      return show({ ...options, type: 'fail' })
    },
    clear() {
      for (const request of requests.values()) closeToastRequest(request)
    },
  })
}

/** Creates an imperative Toast API that requires a mounted ToastServiceBridge in a Tsuki Root. */
export function createToastService(): ToastService {
  const state: ToastServiceState = { binding: null, requests: new Map(), nextRequestId: 1 }
  const service = createBoundToastController(
    () => getActiveRegistration(state)?.controller ?? null,
    state.requests,
    () => state.nextRequestId++,
    () => hasActiveBinding(state.binding),
    'ToastService requires a mounted ToastServiceBridge inside TsukiProvider.',
    () => getActiveRegistration(state)?.getAnimationDuration() ?? 180,
  )
  serviceStates.set(service, state)
  return service
}

export function bindToastService(
  service: ToastService,
  controller: OverlayController,
  registry: OverlayRegistry,
  getAnimationDuration: () => number = () => 180,
): symbol {
  const state = getState(service)
  const current = state.binding
  if (current && current.registry !== registry && hasActiveBinding(current)) {
    throw new Error('A ToastService can only be bound to one TsukiProvider Root at a time.')
  }
  if (current && current.registry !== registry) closeAllRequests(state)

  const binding =
    current?.registry === registry ? current : { controller, registry, registrations: new Map() }
  const token = Symbol('toast-service-binding')
  binding.controller = controller
  binding.registrations.set(token, {
    controller,
    getAnimationDuration,
    lease: 0,
    pending: false,
  })
  state.binding = binding
  return token
}

export function releaseToastService(service: ToastService, token: symbol) {
  const state = getState(service)
  const binding = state.binding
  const registration = binding?.registrations.get(token)
  if (!binding || !registration) return

  registration.pending = true
  const cleanupLease = ++registration.lease
  void Promise.resolve().then(() => {
    if (
      state.binding !== binding ||
      binding.registrations.get(token) !== registration ||
      registration.lease !== cleanupLease
    )
      return

    binding.registrations.delete(token)
    const remaining = [...binding.registrations.values()].filter((entry) => !entry.pending).at(-1)
    if (remaining) {
      binding.controller = remaining.controller
      return
    }
    closeAllRequests(state)
    state.binding = null
  })
}

function closeAllRequests(state: ToastServiceState) {
  for (const request of state.requests.values()) closeToastRequest(request)
}

function getState(service: ToastService): ToastServiceState {
  const state = serviceStates.get(service)
  if (!state) throw new Error('The ToastService was not created by createToastService().')
  return state
}

function ImperativeToastContent({ request }: { request: ToastRequest }) {
  const options = useSyncExternalStore(
    (listener) => {
      request.listeners.add(listener)
      return () => request.listeners.delete(listener)
    },
    () => request.options,
    () => request.options,
  )
  const theme = useTsukiTheme()
  const duration =
    options.duration ?? (options.type === 'loading' ? 0 : theme.components.Toast.duration)
  const {
    afterClose: _afterClose,
    afterOpen: _afterOpen,
    closeOnBack: _closeOnBack,
    closeOnPressOverlay: _closeOnPressOverlay,
    duration: _explicitDuration,
    forbidClick: _forbidClick,
    overlay: _overlay,
    ...contentOptions
  } = options

  useLayoutEffect(() => {
    request.animationDuration = theme.components.Toast.animationDuration
    request.overlayHandle?.update({
      transition: createToastTransition(request.animationDuration, options.position ?? 'middle'),
    })
  }, [options.position, request, theme.components.Toast.animationDuration])

  useEffect(() => {
    if (request.closed || !Number.isFinite(duration) || duration <= 0) return
    const timer = setTimeout(() => closeToastRequest(request), duration)
    return () => clearTimeout(timer)
  }, [duration, options, request])

  return <ToastContent {...contentOptions} onPress={() => closeToastRequest(request)} />
}

function ToastServiceMask({ request }: { request: ToastRequest }) {
  const theme = useTsukiTheme()
  const options = request.options
  return (
    <ToastMask
      closeOnPressOverlay={options.closeOnPressOverlay ?? false}
      classNames={options.classNames}
      forbidClick={options.forbidClick ?? false}
      onPress={() => closeToastRequest(request)}
      overlay={options.overlay ?? false}
      overlayColor={theme.semantic.colorOverlay}
      styles={options.styles}
      testID={options.testID ? `${options.testID}-mask` : undefined}
    />
  )
}
