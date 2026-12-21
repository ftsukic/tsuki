import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import type { OverlayController, OverlayHandle } from '../overlay/controller'
import type { OverlayRegistry } from '../overlay/types'
import { useTsukiTheme } from '../theme/theme'
import { createPopupTransition } from '../overlay/transition/presets'
import { MessageContent } from './message-content'
import type { MessageController, MessageHandle, MessageOptions, MessageService } from './types'

interface MessageRequest {
  readonly id: number
  options: MessageOptions
  animationDuration: number
  readonly listeners: Set<() => void>
  overlayHandle?: OverlayHandle
  closed: boolean
}

interface MessageServiceRegistration {
  controller: OverlayController
  getAnimationDuration: () => number
  lease: number
  pending: boolean
}

interface MessageServiceBinding {
  controller: OverlayController
  registry: OverlayRegistry
  registrations: Map<symbol, MessageServiceRegistration>
}

interface MessageServiceState {
  binding: MessageServiceBinding | null
  requests: Map<number, MessageRequest>
  nextRequestId: number
}

const serviceStates = new WeakMap<MessageService, MessageServiceState>()

function hasActiveBinding(binding: MessageServiceBinding | null): binding is MessageServiceBinding {
  return Boolean(
    binding && [...binding.registrations.values()].some((registration) => !registration.pending),
  )
}

function getActiveRegistration(state: MessageServiceState): MessageServiceRegistration | null {
  if (!hasActiveBinding(state.binding)) return null
  return (
    [...state.binding.registrations.values()]
      .filter((registration) => !registration.pending)
      .at(-1) ?? null
  )
}

function notifyRequest(request: MessageRequest) {
  request.listeners.forEach((listener) => listener())
}

function closeMessageRequest(request: MessageRequest) {
  if (request.closed) return
  request.closed = true
  request.overlayHandle?.close()
}

export function openMessageWithController(
  controller: OverlayController,
  requests: Map<number, MessageRequest>,
  nextId: number,
  options: MessageOptions,
  animationDuration = 220,
  onRemove: (request: MessageRequest) => void = (request) => requests.delete(request.id),
): MessageHandle {
  for (const previous of requests.values()) closeMessageRequest(previous)

  const request: MessageRequest = {
    id: nextId,
    options: { ...options },
    animationDuration,
    listeners: new Set(),
    closed: false,
  }
  requests.set(request.id, request)

  try {
    request.overlayHandle = controller.open({
      content: <ImperativeMessageContent request={request} />,
      transition: createPopupTransition('top', request.animationDuration),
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
    update(patch: Partial<MessageOptions>) {
      if (request.closed || !requests.has(request.id)) return
      request.options = { ...request.options, ...patch }
      request.overlayHandle?.update({
        content: <ImperativeMessageContent request={request} />,
        transition: createPopupTransition('top', request.animationDuration),
      })
      notifyRequest(request)
    },
    close() {
      closeMessageRequest(request)
    },
  })
}

export function createBoundMessageController(
  getController: () => OverlayController | null,
  requests: Map<number, MessageRequest>,
  nextId: () => number,
  canContinue: () => boolean,
  missingMessage: string,
  getAnimationDuration: () => number = () => 220,
  onRemove?: (request: MessageRequest) => void,
): MessageController {
  function show(options: MessageOptions): MessageHandle {
    const controller = canContinue() ? getController() : null
    if (!controller) throw new Error(missingMessage)
    return openMessageWithController(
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
    info(options: Omit<MessageOptions, 'type'>) {
      return show({ ...options, type: 'info' })
    },
    success(options: Omit<MessageOptions, 'type'>) {
      return show({ ...options, type: 'success' })
    },
    warning(options: Omit<MessageOptions, 'type'>) {
      return show({ ...options, type: 'warning' })
    },
    error(options: Omit<MessageOptions, 'type'>) {
      return show({ ...options, type: 'error' })
    },
    loading(options: Omit<MessageOptions, 'type'>) {
      return show({ ...options, type: 'loading' })
    },
    clear() {
      for (const request of requests.values()) closeMessageRequest(request)
    },
  })
}

export function createMessageService(): MessageService {
  const state: MessageServiceState = { binding: null, requests: new Map(), nextRequestId: 1 }
  const service = createBoundMessageController(
    () => getActiveRegistration(state)?.controller ?? null,
    state.requests,
    () => state.nextRequestId++,
    () => hasActiveBinding(state.binding),
    'MessageService requires a mounted MessageServiceBridge inside TsukiProvider.',
    () => getActiveRegistration(state)?.getAnimationDuration() ?? 220,
  )
  serviceStates.set(service, state)
  return service
}

export function bindMessageService(
  service: MessageService,
  controller: OverlayController,
  registry: OverlayRegistry,
  getAnimationDuration: () => number = () => 220,
): symbol {
  const state = getState(service)
  const current = state.binding
  if (current && current.registry !== registry && hasActiveBinding(current)) {
    throw new Error('A MessageService can only be bound to one TsukiProvider Root at a time.')
  }
  if (current && current.registry !== registry) closeAllRequests(state)

  const binding =
    current?.registry === registry ? current : { controller, registry, registrations: new Map() }
  const token = Symbol('message-service-binding')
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

export function releaseMessageService(service: MessageService, token: symbol) {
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

function closeAllRequests(state: MessageServiceState) {
  for (const request of state.requests.values()) closeMessageRequest(request)
}

function getState(service: MessageService): MessageServiceState {
  const state = serviceStates.get(service)
  if (!state) throw new Error('The MessageService was not created by createMessageService().')
  return state
}

function ImperativeMessageContent({ request }: { request: MessageRequest }) {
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
    options.duration ?? (options.type === 'loading' ? 0 : theme.components.Message.duration)

  useLayoutEffect(() => {
    request.animationDuration = theme.components.Message.animationDuration
    request.overlayHandle?.update({
      transition: createPopupTransition('top', request.animationDuration),
    })
  }, [request, theme.components.Message.animationDuration])

  useEffect(() => {
    if (request.closed || !Number.isFinite(duration) || duration <= 0) return
    const timer = setTimeout(() => closeMessageRequest(request), duration)
    return () => clearTimeout(timer)
  }, [duration, options, request])

  const {
    afterClose: _afterClose,
    afterOpen: _afterOpen,
    duration: _explicitDuration,
    ...contentOptions
  } = options
  return <MessageContent {...contentOptions} />
}
