import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import type { OverlayController, OverlayHandle } from '../overlay/controller'
import type { OverlayRegistry } from '../overlay/types'
import { useTsukiTheme } from '../theme/theme'
import { NotifyContent } from './notify-content'
import { createNotifyTransition } from './style'
import type { NotifyController, NotifyHandle, NotifyOptions, NotifyService } from './types'

interface NotifyRequest {
  readonly id: number
  options: NotifyOptions
  animationDuration: number
  readonly listeners: Set<() => void>
  overlayHandle?: OverlayHandle
  closed: boolean
}

interface NotifyServiceRegistration {
  controller: OverlayController
  getAnimationDuration: () => number
  lease: number
  pending: boolean
}

interface NotifyServiceBinding {
  controller: OverlayController
  registry: OverlayRegistry
  registrations: Map<symbol, NotifyServiceRegistration>
}

interface NotifyServiceState {
  binding: NotifyServiceBinding | null
  requests: Map<number, NotifyRequest>
  nextRequestId: number
}

const serviceStates = new WeakMap<NotifyService, NotifyServiceState>()

function hasActiveBinding(binding: NotifyServiceBinding | null): binding is NotifyServiceBinding {
  return Boolean(
    binding && [...binding.registrations.values()].some((registration) => !registration.pending),
  )
}

function getActiveRegistration(state: NotifyServiceState): NotifyServiceRegistration | null {
  if (!hasActiveBinding(state.binding)) return null
  return (
    [...state.binding.registrations.values()]
      .filter((registration) => !registration.pending)
      .at(-1) ?? null
  )
}

function notifyRequest(request: NotifyRequest) {
  request.listeners.forEach((listener) => listener())
}

function closeNotifyRequest(request: NotifyRequest) {
  if (request.closed) return
  request.closed = true
  request.overlayHandle?.close()
}

export function openNotifyWithController(
  controller: OverlayController,
  requests: Map<number, NotifyRequest>,
  nextId: number,
  options: NotifyOptions,
  animationDuration = 220,
  onRemove: (request: NotifyRequest) => void = (request) => requests.delete(request.id),
): NotifyHandle {
  for (const previous of requests.values()) closeNotifyRequest(previous)

  const request: NotifyRequest = {
    id: nextId,
    options: { ...options },
    animationDuration,
    listeners: new Set(),
    closed: false,
  }
  requests.set(request.id, request)

  try {
    request.overlayHandle = controller.open({
      content: <ImperativeNotifyContent request={request} />,
      transition: createNotifyTransition(request.animationDuration),
      accessibility: { mode: 'non-modal' },
      backBehavior: 'passthrough',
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
    update(patch: Partial<NotifyOptions>) {
      if (request.closed || !requests.has(request.id)) return
      request.options = { ...request.options, ...patch }
      request.overlayHandle?.update({
        content: <ImperativeNotifyContent request={request} />,
        transition: createNotifyTransition(request.animationDuration),
      })
      notifyRequest(request)
    },
    close() {
      closeNotifyRequest(request)
    },
  })
}

export function createBoundNotifyController(
  getController: () => OverlayController | null,
  requests: Map<number, NotifyRequest>,
  nextId: () => number,
  canContinue: () => boolean,
  missingMessage: string,
  getAnimationDuration: () => number = () => 220,
  onRemove?: (request: NotifyRequest) => void,
): NotifyController {
  function show(options: NotifyOptions): NotifyHandle {
    const controller = canContinue() ? getController() : null
    if (!controller) throw new Error(missingMessage)
    return openNotifyWithController(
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
    primary(options: Omit<NotifyOptions, 'type'>) {
      return show({ ...options, type: 'primary' })
    },
    success(options: Omit<NotifyOptions, 'type'>) {
      return show({ ...options, type: 'success' })
    },
    warning(options: Omit<NotifyOptions, 'type'>) {
      return show({ ...options, type: 'warning' })
    },
    danger(options: Omit<NotifyOptions, 'type'>) {
      return show({ ...options, type: 'danger' })
    },
    clear() {
      for (const request of requests.values()) closeNotifyRequest(request)
    },
  })
}

/** Creates an imperative Notify API that requires a mounted NotifyServiceBridge in a Tsuki Root. */
export function createNotifyService(): NotifyService {
  const state: NotifyServiceState = { binding: null, requests: new Map(), nextRequestId: 1 }
  const service = createBoundNotifyController(
    () => getActiveRegistration(state)?.controller ?? null,
    state.requests,
    () => state.nextRequestId++,
    () => hasActiveBinding(state.binding),
    'NotifyService requires a mounted NotifyServiceBridge inside TsukiProvider.',
    () => getActiveRegistration(state)?.getAnimationDuration() ?? 220,
  )
  serviceStates.set(service, state)
  return service
}

export function bindNotifyService(
  service: NotifyService,
  controller: OverlayController,
  registry: OverlayRegistry,
  getAnimationDuration: () => number = () => 220,
): symbol {
  const state = getState(service)
  const current = state.binding
  if (current && current.registry !== registry && hasActiveBinding(current)) {
    throw new Error('A NotifyService can only be bound to one TsukiProvider Root at a time.')
  }
  if (current && current.registry !== registry) closeAllRequests(state)

  const binding =
    current?.registry === registry ? current : { controller, registry, registrations: new Map() }
  const token = Symbol('notify-service-binding')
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

export function releaseNotifyService(service: NotifyService, token: symbol) {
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

function closeAllRequests(state: NotifyServiceState) {
  for (const request of state.requests.values()) closeNotifyRequest(request)
}

function getState(service: NotifyService): NotifyServiceState {
  const state = serviceStates.get(service)
  if (!state) throw new Error('The NotifyService was not created by createNotifyService().')
  return state
}

function ImperativeNotifyContent({ request }: { request: NotifyRequest }) {
  const options = useSyncExternalStore(
    (listener) => {
      request.listeners.add(listener)
      return () => request.listeners.delete(listener)
    },
    () => request.options,
    () => request.options,
  )
  const theme = useTsukiTheme()
  const duration = options.duration ?? theme.components.Notify.duration

  useLayoutEffect(() => {
    request.animationDuration = theme.components.Notify.animationDuration
    request.overlayHandle?.update({
      transition: createNotifyTransition(request.animationDuration),
    })
  }, [request, theme.components.Notify.animationDuration])

  useEffect(() => {
    if (request.closed || !Number.isFinite(duration) || duration <= 0) return
    const timer = setTimeout(() => closeNotifyRequest(request), duration)
    return () => clearTimeout(timer)
  }, [duration, options, request])

  const {
    afterClose: _afterClose,
    afterOpen: _afterOpen,
    duration: _explicitDuration,
    ...contentOptions
  } = options
  return <NotifyContent {...contentOptions} onCloseRequest={() => closeNotifyRequest(request)} />
}
