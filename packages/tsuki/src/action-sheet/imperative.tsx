import { useContext, useLayoutEffect, useSyncExternalStore } from 'react'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { PopupContent } from '../popup/popup-content'
import { PopupMask } from '../popup/popup-mask'
import { createPopupTransition } from '../overlay/transition/presets'
import type { OverlayController, OverlayHandle } from '../overlay/controller'
import type { OverlayRegistry } from '../overlay/types'
import { cn } from '../style/cn'
import { useTsukiTheme } from '../theme/theme'
import { ActionSheetContent } from './action-sheet-content'
import type {
  ActionSheetAction,
  ActionSheetController,
  ActionSheetDismissReason,
  ActionSheetHandle,
  ActionSheetOptions,
  ActionSheetResult,
  ActionSheetService,
} from './types'

interface ActionSheetRequest {
  readonly id: number
  options: ActionSheetOptions
  animationDuration: number
  readonly listeners: Set<() => void>
  overlayHandle?: OverlayHandle
  resolve: (result: ActionSheetResult) => void
  settled: boolean
  confirming: boolean
  dismissFromOwner?: (reason: Exclude<ActionSheetDismissReason, 'programmatic'>) => void
}

interface ActionSheetServiceRegistration {
  controller: OverlayController
  getAnimationDuration: () => number
  lease: number
  pending: boolean
}

interface ActionSheetServiceBinding {
  controller: OverlayController
  registry: OverlayRegistry
  registrations: Map<symbol, ActionSheetServiceRegistration>
}

interface ActionSheetServiceState {
  binding: ActionSheetServiceBinding | null
  requests: Map<number, ActionSheetRequest>
  nextRequestId: number
}

const serviceStates = new WeakMap<ActionSheetService, ActionSheetServiceState>()

function hasActiveBinding(
  binding: ActionSheetServiceBinding | null,
): binding is ActionSheetServiceBinding {
  return Boolean(
    binding && [...binding.registrations.values()].some((registration) => !registration.pending),
  )
}

function getActiveRegistration(
  state: ActionSheetServiceState,
): ActionSheetServiceRegistration | null {
  if (!hasActiveBinding(state.binding)) return null
  return (
    [...state.binding.registrations.values()]
      .filter((registration) => !registration.pending)
      .at(-1) ?? null
  )
}

function notifyRequest(request: ActionSheetRequest) {
  request.listeners.forEach((listener) => listener())
}

function settleRequest(request: ActionSheetRequest, result: ActionSheetResult) {
  if (request.settled) return
  request.settled = true
  request.resolve(result)
}

function dismissRequest(request: ActionSheetRequest, reason: ActionSheetDismissReason) {
  if (request.confirming && (reason === 'overlay' || reason === 'back')) return
  settleRequest(request, { dismissed: true, reason })
  request.overlayHandle?.close()
}

function createMask(request: ActionSheetRequest) {
  return (
    <PopupMask
      classNames={request.options.classNames}
      onPress={() => {
        if (!request.confirming && request.options.closeOnPressOverlay !== false) {
          request.dismissFromOwner?.('overlay')
        }
      }}
      style={request.options.styles?.mask}
      testID={request.options.testID ? `${request.options.testID}-mask` : 'action-sheet-mask'}
    />
  )
}

function createRejectedHandle(error: Error): ActionSheetHandle {
  return Object.freeze({
    update: () => undefined,
    close: () => undefined,
    result: Promise.reject(error),
  })
}

export function openActionSheetWithController(
  controller: OverlayController,
  requests: Map<number, ActionSheetRequest>,
  nextId: number,
  options: ActionSheetOptions,
  animationDuration = 240,
  onRemove: (request: ActionSheetRequest) => void = (request) => requests.delete(request.id),
): ActionSheetHandle {
  for (const previous of [...requests.values()]) {
    dismissRequest(previous, 'programmatic')
  }

  let resolveResult!: (result: ActionSheetResult) => void
  const result = new Promise<ActionSheetResult>((resolve) => {
    resolveResult = resolve
  })
  const request: ActionSheetRequest = {
    id: nextId,
    options: { ...options },
    animationDuration,
    listeners: new Set(),
    resolve: resolveResult,
    settled: false,
    confirming: false,
  }
  requests.set(request.id, request)

  try {
    request.overlayHandle = controller.open({
      content: <ImperativeActionSheetContent request={request} />,
      mask: createMask(request),
      transition: createPopupTransition('bottom', request.animationDuration),
      accessibility: {
        mode: 'modal',
        initialFocusRef: request.options.initialFocusRef,
        returnFocusRef: request.options.returnFocusRef,
      },
      backBehavior: request.options.closeOnBack === false ? 'consume' : 'dismiss',
      onBack:
        request.options.closeOnBack === false
          ? undefined
          : () => request.dismissFromOwner?.('back'),
      onEntered: () => request.options.afterOpen?.(),
      onExited: () => {
        onRemove(request)
        request.options.afterClose?.()
      },
    })
  } catch (error) {
    requests.delete(request.id)
    settleRequest(request, { dismissed: true, reason: 'programmatic' })
    throw error
  }

  return Object.freeze({
    update(patch: Partial<ActionSheetOptions>) {
      if (request.settled || !requests.has(request.id)) return
      request.options = { ...request.options, ...patch }
      request.overlayHandle?.update({
        content: <ImperativeActionSheetContent request={request} />,
        mask: createMask(request),
        transition: createPopupTransition('bottom', request.animationDuration),
        accessibility: {
          mode: 'modal',
          initialFocusRef: request.options.initialFocusRef,
          returnFocusRef: request.options.returnFocusRef,
        },
        backBehavior: request.options.closeOnBack === false ? 'consume' : 'dismiss',
        onBack:
          request.options.closeOnBack === false
            ? undefined
            : () => request.dismissFromOwner?.('back'),
      })
      notifyRequest(request)
    },
    close() {
      dismissRequest(request, 'programmatic')
    },
    result,
  })
}

export function createBoundActionSheetController(
  getController: () => OverlayController | null,
  requests: Map<number, ActionSheetRequest>,
  nextId: () => number,
  canContinue: () => boolean,
  missingMessage: string,
  getAnimationDuration: () => number = () => 240,
  onRemove?: (request: ActionSheetRequest) => void,
): ActionSheetController {
  function open(options: ActionSheetOptions = {}): ActionSheetHandle {
    const controller = canContinue() ? getController() : null
    if (!controller) return createRejectedHandle(new Error(missingMessage))
    return openActionSheetWithController(
      controller,
      requests,
      nextId(),
      options,
      getAnimationDuration(),
      onRemove,
    )
  }

  return Object.freeze({
    open,
    show(options: ActionSheetOptions = {}) {
      return open(options).result
    },
    closeAll() {
      for (const request of [...requests.values()]) dismissRequest(request, 'programmatic')
    },
  })
}

/** Creates an ActionSheet controller whose methods require a mounted Root bridge. */
export function createActionSheetService(): ActionSheetService {
  const state: ActionSheetServiceState = {
    binding: null,
    requests: new Map(),
    nextRequestId: 1,
  }
  const service = createBoundActionSheetController(
    () => getActiveRegistration(state)?.controller ?? null,
    state.requests,
    () => state.nextRequestId++,
    () => hasActiveBinding(state.binding),
    'ActionSheetService requires a mounted ActionSheetServiceBridge inside TsukiProvider.',
    () => getActiveRegistration(state)?.getAnimationDuration() ?? 240,
  )
  serviceStates.set(service, state)
  return service
}

export function bindActionSheetService(
  service: ActionSheetService,
  controller: OverlayController,
  registry: OverlayRegistry,
  getAnimationDuration: () => number = () => 240,
): symbol {
  const state = getState(service)
  const current = state.binding
  if (current && current.registry !== registry && hasActiveBinding(current)) {
    throw new Error('An ActionSheetService can only be bound to one TsukiProvider Root at a time.')
  }
  if (current && current.registry !== registry) closeAllRequests(state)

  const binding =
    current?.registry === registry ? current : { controller, registry, registrations: new Map() }
  const token = Symbol('action-sheet-service-binding')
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

export function releaseActionSheetService(service: ActionSheetService, token: symbol) {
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
    ) {
      return
    }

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

function closeAllRequests(state: ActionSheetServiceState) {
  for (const request of [...state.requests.values()]) dismissRequest(request, 'programmatic')
}

function getState(service: ActionSheetService): ActionSheetServiceState {
  const state = serviceStates.get(service)
  if (!state)
    throw new Error('The ActionSheetService was not created by createActionSheetService().')
  return state
}

function selectAction(request: ActionSheetRequest, action: ActionSheetAction, index: number) {
  if (request.settled || action.disabled || action.loading) return
  action.onPress?.(action, index)
  if (request.options.closeOnSelect !== false) {
    settleRequest(request, { action, index })
    request.overlayHandle?.close()
  }
}

function ImperativeActionSheetContent({ request }: { request: ActionSheetRequest }) {
  const options = useSyncExternalStore(
    (listener) => {
      request.listeners.add(listener)
      return () => request.listeners.delete(listener)
    },
    () => request.options,
    () => request.options,
  )
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const {
    afterClose: _afterClose,
    afterOpen: _afterOpen,
    closeOnBack: _closeOnBack,
    closeOnPressOverlay: _closeOnPressOverlay,
    closeOnSelect: _closeOnSelect,
    initialFocusRef: _initialFocusRef,
    returnFocusRef: _returnFocusRef,
    safeAreaInsetBottom = true,
    safeAreaPlacement = 'content',
    className,
    classNames,
    style,
    styles,
    testID,
    title,
    description,
    actions,
    cancelText,
    children,
    ...viewProps
  } = options

  useLayoutEffect(() => {
    request.animationDuration = theme.components.ActionSheet.animationDuration
    request.overlayHandle?.update({
      transition: createPopupTransition('bottom', request.animationDuration),
    })
  }, [request, theme.components.ActionSheet.animationDuration])

  useLayoutEffect(() => {
    request.dismissFromOwner = (reason) => dismissRequest(request, reason)
    return () => {
      request.dismissFromOwner = undefined
    }
  }, [request])

  return (
    <PopupContent
      bottomSafeAreaInset={safeAreaInsets?.bottom ?? 0}
      className={cn('bg-tsuki-actionsheet-background rounded-t-tsuki-actionsheet', className)}
      classNames={classNames}
      position="bottom"
      round
      scrollable={false}
      closeable={false}
      keyboardAvoiding={false}
      safeAreaInsetTop={false}
      safeAreaInsetBottom={safeAreaInsetBottom}
      safeAreaPlacement={safeAreaPlacement}
      topSafeAreaInset={safeAreaInsets?.top ?? 0}
      testID={testID}
      style={style}
      styles={styles}
      onClose={() => dismissRequest(request, 'programmatic')}
    >
      <ActionSheetContent
        title={title}
        description={description}
        actions={actions}
        cancelText={cancelText}
        classNames={classNames}
        styles={styles}
        testID={testID}
        onActionPress={(action, index) => selectAction(request, action, index)}
        onCancelPress={() => dismissRequest(request, 'cancel')}
        onConfirmationComplete={(action, index) => {
          if (request.settled) return
          settleRequest(request, { action, index })
          request.overlayHandle?.close()
        }}
        onConfirmingChange={(confirming) => {
          request.confirming = confirming
          request.overlayHandle?.update({
            backBehavior:
              confirming || request.options.closeOnBack === false ? 'consume' : 'dismiss',
            onBack:
              request.options.closeOnBack === false
                ? undefined
                : () => request.dismissFromOwner?.('back'),
          })
        }}
        {...viewProps}
      >
        {children}
      </ActionSheetContent>
    </PopupContent>
  )
}
