import type { OverlayController, OverlayHandle } from '../overlay/controller'
import type { OverlayRegistry } from '../overlay/types'
import { createPopupTransition } from '../overlay/transition/presets'
import { MessageStack } from './message-stack'
import type { MessageStackStore } from './message-stack'
import type {
  MessageController,
  MessageHandle,
  MessageOptions,
  MessageService,
  MessageServiceOptions,
} from './types'

interface MessageRequest {
  readonly id: number
  options: MessageOptions
  phase: 'active' | 'exiting'
  closed: boolean
}

interface MessageServiceRegistration {
  controller: OverlayController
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
  snapshot: readonly MessageRequest[]
  listeners: Set<() => void>
  nextRequestId: number
  maxCount: number
  overlayHandle?: OverlayHandle
  overlayClosing: boolean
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

function publish(state: MessageServiceState) {
  state.snapshot = [...state.requests.values()]
  state.listeners.forEach((listener) => listener())
}

function closeMessageRequest(state: MessageServiceState, request: MessageRequest) {
  if (request.closed) return
  request.closed = true
  request.phase = 'exiting'
  publish(state)
}

function finishMessageExit(state: MessageServiceState, id: number) {
  const request = state.requests.get(id)
  if (!request || request.phase !== 'exiting') return

  state.requests.delete(id)
  publish(state)
  try {
    request.options.afterClose?.()
  } finally {
    if (state.requests.size === 0 && state.overlayHandle && !state.overlayClosing) {
      state.overlayClosing = true
      state.overlayHandle.close()
    }
  }
}

function getStackStore(state: MessageServiceState): MessageStackStore {
  return {
    subscribe(listener) {
      state.listeners.add(listener)
      return () => state.listeners.delete(listener)
    },
    getSnapshot() {
      return state.snapshot
    },
  }
}

function ensureStackOverlay(state: MessageServiceState, controller: OverlayController) {
  if (state.overlayHandle) {
    if (state.overlayClosing) {
      if (state.overlayHandle.update({ visible: true })) {
        state.overlayClosing = false
        return
      }
      state.overlayHandle = undefined
      state.overlayClosing = false
    } else {
      return
    }
  }

  const handle = controller.open({
    content: (
      <MessageStack
        store={getStackStore(state)}
        onClose={(id) => {
          const request = state.requests.get(id)
          if (request) closeMessageRequest(state, request)
        }}
        onExit={(id) => finishMessageExit(state, id)}
      />
    ),
    transition: createPopupTransition('top', 0),
    accessibility: { mode: 'non-modal' },
    backBehavior: 'passthrough',
    onExited: () => {
      state.overlayHandle = undefined
      state.overlayClosing = false
    },
  })
  state.overlayHandle = handle
}

function enforceMaxCount(state: MessageServiceState) {
  const active = [...state.requests.values()].filter((request) => request.phase === 'active')
  const overflow = active.length - state.maxCount
  if (overflow <= 0) return
  for (const request of active.slice(0, overflow)) {
    request.closed = true
    request.phase = 'exiting'
  }
}

function openMessageWithController(
  controller: OverlayController,
  state: MessageServiceState,
  options: MessageOptions,
): MessageHandle {
  ensureStackOverlay(state, controller)
  const request: MessageRequest = {
    id: state.nextRequestId++,
    options: { ...options },
    phase: 'active',
    closed: false,
  }
  state.requests.set(request.id, request)
  enforceMaxCount(state)
  publish(state)

  return Object.freeze({
    update(patch: Partial<MessageOptions>) {
      if (request.closed || !state.requests.has(request.id)) return
      request.options = { ...request.options, ...patch }
      publish(state)
    },
    close() {
      closeMessageRequest(state, request)
    },
  })
}

function createController(state: MessageServiceState): MessageController {
  function show(options: MessageOptions): MessageHandle {
    const registration = getActiveRegistration(state)
    if (!registration) {
      throw new Error(
        'MessageService requires a mounted MessageServiceBridge inside TsukiProvider.',
      )
    }
    return openMessageWithController(registration.controller, state, options)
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
      for (const request of state.requests.values()) closeMessageRequest(state, request)
    },
  })
}

function normalizeMaxCount(maxCount: number | undefined) {
  return typeof maxCount === 'number' && Number.isFinite(maxCount)
    ? Math.max(1, Math.floor(maxCount))
    : 5
}

export function createMessageService(options: MessageServiceOptions = {}): MessageService {
  const state: MessageServiceState = {
    binding: null,
    requests: new Map(),
    snapshot: [],
    listeners: new Set(),
    nextRequestId: 1,
    maxCount: normalizeMaxCount(options.maxCount),
    overlayClosing: false,
  }
  const controller = createController(state)
  const service = Object.freeze({ ...controller, maxCount: state.maxCount })
  serviceStates.set(service, state)
  return service
}

export function bindMessageService(
  service: MessageService,
  controller: OverlayController,
  registry: OverlayRegistry,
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
  binding.registrations.set(token, { controller, lease: 0, pending: false })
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
  for (const request of state.requests.values()) closeMessageRequest(state, request)
}

function getState(service: MessageService): MessageServiceState {
  const state = serviceStates.get(service)
  if (!state) throw new Error('The MessageService was not created by createMessageService().')
  return state
}
