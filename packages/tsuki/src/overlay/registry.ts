import type {
  OverlayBackResultSnapshot,
  OverlayEntry,
  OverlayHostRegistration,
  OverlayMountOptions,
  OverlayRegistry,
  OverlayUpdate,
  PortalEntry,
  PortalHostRegistration,
  PortalMountOptions,
  PortalUpdate,
} from './types'
import type { ResolvedTheme } from '../theme/types'

function freezeEntry(entry: OverlayEntry): OverlayEntry {
  return Object.freeze(entry)
}

function normalizeOverlayHost(host?: string) {
  return host && host.trim() ? host : 'root'
}

function hasSameValues(first: object, second: object) {
  const firstKeys = Object.keys(first)
  const secondKeys = Object.keys(second)
  if (firstKeys.length !== secondKeys.length) return false
  return firstKeys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(second, key) &&
      Object.is((first as Record<string, unknown>)[key], (second as Record<string, unknown>)[key]),
  )
}

function hasSameTheme(first: ResolvedTheme, second: ResolvedTheme) {
  if (first === second) return true
  if (
    first.scheme !== second.scheme ||
    !hasSameValues(first.typography, second.typography) ||
    !hasSameValues(first.singleLineTextInput ?? {}, second.singleLineTextInput ?? {}) ||
    !hasSameValues(first.semantic, second.semantic) ||
    !hasSameValues(first.motion, second.motion)
  ) {
    return false
  }

  const firstComponents = Object.keys(first.components) as (keyof ResolvedTheme['components'])[]
  const secondComponents = Object.keys(second.components) as (keyof ResolvedTheme['components'])[]
  return (
    firstComponents.length === secondComponents.length &&
    firstComponents.every(
      (name) =>
        Object.prototype.hasOwnProperty.call(second.components, name) &&
        hasSameValues(first.components[name], second.components[name]),
    )
  )
}

function resolveAccessibility(
  config: OverlayMountOptions['accessibility'],
  current?: OverlayEntry['accessibility'],
): OverlayEntry['accessibility'] {
  const mode = config?.mode ?? 'non-modal'
  const initialFocusRef = config?.initialFocusRef
  const returnFocusRef = config?.returnFocusRef
  if (
    current &&
    current.mode === mode &&
    current.initialFocusRef === initialFocusRef &&
    current.returnFocusRef === returnFocusRef
  ) {
    return current
  }

  return Object.freeze({ mode, initialFocusRef, returnFocusRef })
}

export function createOverlayRegistry(): OverlayRegistry {
  const entries = new Map<number, OverlayEntry>()
  const portalEntries = new Map<number, PortalEntry>()
  const listeners = new Set<() => void>()
  const portalListeners = new Set<() => void>()
  const portalHosts = new Map<string, PortalHostRegistration[]>()
  const portalHostListeners = new Set<() => void>()
  const hostListeners = new Set<() => void>()
  const backResultListeners = new Set<() => void>()
  const registeredPortalHosts: PortalHostRegistration[] = []
  const registeredHosts: OverlayHostRegistration[] = []
  let nextId = 1
  let nextPortalId = 1
  let nextOrder = 0
  let hostGeneration = 0
  let portalHostGeneration = 0
  const hostStack: OverlayHostRegistration[] = []
  let snapshot: readonly OverlayEntry[] = Object.freeze([])
  let portalSnapshot: readonly PortalEntry[] = Object.freeze([])
  let backResultSnapshot: OverlayBackResultSnapshot = Object.freeze({ count: 0, consumed: false })
  let disposed = false
  let activationNotificationPending = false

  function publishEntries() {
    snapshot = Object.freeze([...entries.values()])
    listeners.forEach((listener) => listener())
  }

  function publishPortals() {
    portalSnapshot = Object.freeze([...portalEntries.values()])
    portalListeners.forEach((listener) => listener())
  }

  function updatePortal(id: number, patch: PortalUpdate) {
    const current = portalEntries.get(id)
    if (!current || disposed) return false

    const next = Object.freeze({ ...current, ...patch })
    if (hasSameValues(current, next)) return true
    portalEntries.set(id, next)
    publishPortals()
    return true
  }

  function publishBackResult(consumed: boolean) {
    backResultSnapshot = Object.freeze({ count: backResultSnapshot.count + 1, consumed })
    backResultListeners.forEach((listener) => listener())
    return consumed
  }

  function requireDismissHandler(backBehavior: OverlayEntry['backBehavior'], onBack?: () => void) {
    if (backBehavior === 'dismiss' && !onBack) {
      throw new Error('Overlay entries with backBehavior="dismiss" require an onBack callback.')
    }
  }

  function update(id: number, patch: OverlayUpdate) {
    const current = entries.get(id)
    if (!current || disposed) return false

    const backBehavior = patch.backBehavior ?? current.backBehavior
    const onBack = Object.prototype.hasOwnProperty.call(patch, 'onBack')
      ? patch.onBack
      : current.onBack
    const onEntered = Object.prototype.hasOwnProperty.call(patch, 'onEntered')
      ? patch.onEntered
      : current.onEntered
    const onExited = Object.prototype.hasOwnProperty.call(patch, 'onExited')
      ? patch.onExited
      : current.onExited
    const busy = patch.busy ?? current.busy
    const ready = patch.ready ?? current.ready
    const host = patch.host === undefined ? current.host : normalizeOverlayHost(patch.host)
    requireDismissHandler(backBehavior, onBack)

    const requestedVisible =
      patch.visible ?? (patch.closing === undefined ? current.visible : !patch.closing)
    let phase = current.phase
    let generation = current.generation

    if (requestedVisible && (phase === 'hidden' || phase === 'exiting')) {
      phase = 'entering'
      generation += 1
    } else if (!requestedVisible && (phase === 'entering' || phase === 'entered')) {
      phase = 'exiting'
      generation += 1
    }

    const next = freezeEntry({
      ...current,
      ...patch,
      host,
      visible: requestedVisible,
      ready,
      phase,
      generation,
      backBehavior,
      onBack,
      onEntered,
      onExited,
      busy,
      closing: phase === 'exiting',
      accessibility: Object.prototype.hasOwnProperty.call(patch, 'accessibility')
        ? resolveAccessibility(patch.accessibility, current.accessibility)
        : current.accessibility,
    })
    if (hasSameValues(current, next)) return true
    entries.set(id, next)
    publishEntries()
    return true
  }

  function completeEnter(id: number, generation: number) {
    const current = entries.get(id)
    if (disposed || !current || current.phase !== 'entering' || current.generation !== generation) {
      return false
    }

    entries.set(id, freezeEntry({ ...current, phase: 'entered' }))
    publishEntries()
    current.onEntered?.()
    return true
  }

  function completeExit(id: number, generation: number) {
    const current = entries.get(id)
    if (disposed || !current || current.phase !== 'exiting' || current.generation !== generation) {
      return false
    }

    entries.delete(id)
    publishEntries()
    current.onExited?.()
    return true
  }

  return {
    mount(options: OverlayMountOptions) {
      if (disposed) return 0
      requireDismissHandler(options.backBehavior, options.onBack)
      const id = nextId++
      const visible = options.visible ?? true
      const phase = visible ? 'entering' : 'hidden'
      entries.set(
        id,
        freezeEntry({
          id,
          order: nextOrder++,
          host: normalizeOverlayHost(options.host),
          content: options.content,
          mask: options.mask,
          transition: options.transition,
          onTransitionProgress: options.onTransitionProgress,
          phase,
          generation: visible ? 1 : 0,
          visible,
          ready: options.ready ?? true,
          closing: false,
          busy: options.busy ?? false,
          backBehavior: options.backBehavior,
          onBack: options.onBack,
          onEntered: options.onEntered,
          onExited: options.onExited,
          accessibility: resolveAccessibility(options.accessibility),
          theme: options.theme,
          themeScope: options.themeScope,
          renderThemeScope: options.renderThemeScope,
        }),
      )
      publishEntries()
      return id
    },

    update,

    unmount(id: number) {
      if (disposed) return false
      if (!entries.delete(id)) return false
      publishEntries()
      return true
    },

    completeEnter,

    completeExit,

    disposeRoot() {
      if (disposed) return
      disposed = true
      activationNotificationPending = false
      entries.clear()
      portalEntries.clear()
      snapshot = Object.freeze([])
      portalSnapshot = Object.freeze([])
      backResultSnapshot = Object.freeze({ count: 0, consumed: false })
      portalHosts.clear()
      hostStack.length = 0
      listeners.forEach((listener) => listener())
      portalListeners.forEach((listener) => listener())
      portalHostListeners.forEach((listener) => listener())
      hostListeners.forEach((listener) => listener())
      backResultListeners.forEach((listener) => listener())
    },

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    getSnapshot() {
      return snapshot
    },

    mountPortal(options: PortalMountOptions) {
      if (disposed) return 0
      const id = nextPortalId++
      portalEntries.set(
        id,
        Object.freeze({
          id,
          order: nextOrder++,
          host: options.host ?? 'root',
          content: options.content,
          theme: options.theme,
          themeScope: options.themeScope,
          renderThemeScope: options.renderThemeScope,
        }),
      )
      publishPortals()
      return id
    },

    updatePortal,

    unmountPortal(id: number) {
      if (disposed || !portalEntries.delete(id)) return false
      publishPortals()
      return true
    },

    subscribePortals(listener: () => void) {
      portalListeners.add(listener)
      return () => portalListeners.delete(listener)
    },

    getPortalSnapshot() {
      return portalSnapshot
    },

    registerPortalHost(name: string, nextHost: object) {
      if (!name.trim() || name === 'root') {
        throw new Error(
          'PortalHost names must be non-empty and cannot use the reserved name "root".',
        )
      }
      const registration = Object.freeze({
        name,
        host: nextHost,
        generation: ++portalHostGeneration,
      })
      registeredPortalHosts.push(registration)
      if (!disposed) portalHosts.set(name, [...(portalHosts.get(name) ?? []), registration])
      portalHostListeners.forEach((listener) => listener())
      return registration
    },

    unregisterPortalHost(registration: PortalHostRegistration) {
      const registrationIndex = registeredPortalHosts.indexOf(registration)
      if (registrationIndex < 0) return false
      registeredPortalHosts.splice(registrationIndex, 1)
      const stack = portalHosts.get(registration.name)
      if (stack) {
        const index = stack.indexOf(registration)
        if (index >= 0) stack.splice(index, 1)
        if (!stack.length) portalHosts.delete(registration.name)
      }
      portalHostListeners.forEach((listener) => listener())
      return true
    },

    subscribePortalHosts(listener) {
      portalHostListeners.add(listener)
      return () => portalHostListeners.delete(listener)
    },
    getPortalHostSnapshot(name) {
      const stack = portalHosts.get(name)
      return stack?.[stack.length - 1] ?? null
    },

    registerHost(nextHost: object) {
      const registration = Object.freeze({ host: nextHost, generation: ++hostGeneration })
      registeredHosts.push(registration)
      if (!disposed) hostStack.push(registration)
      hostListeners.forEach((listener) => listener())
      return registration
    },

    unregisterHost(registration: OverlayHostRegistration) {
      const registrationIndex = registeredHosts.indexOf(registration)
      if (registrationIndex < 0) return false
      registeredHosts.splice(registrationIndex, 1)
      const index = hostStack.indexOf(registration)
      if (index >= 0) hostStack.splice(index, 1)
      hostListeners.forEach((listener) => listener())
      return true
    },

    subscribeHost(listener) {
      hostListeners.add(listener)
      return () => hostListeners.delete(listener)
    },
    getHostSnapshot() {
      return hostStack[hostStack.length - 1] ?? null
    },
    activateRoot({ notify = true }: { notify?: boolean } = {}) {
      if (disposed) {
        disposed = false
        for (const registration of registeredHosts) hostStack.push(registration)
        for (const registration of registeredPortalHosts) {
          portalHosts.set(registration.name, [
            ...(portalHosts.get(registration.name) ?? []),
            registration,
          ])
        }
        snapshot = Object.freeze([...entries.values()])
        portalSnapshot = Object.freeze([...portalEntries.values()])
        activationNotificationPending = true
      }

      if (!notify || !activationNotificationPending) return
      activationNotificationPending = false
      listeners.forEach((listener) => listener())
      portalListeners.forEach((listener) => listener())
      portalHostListeners.forEach((listener) => listener())
      hostListeners.forEach((listener) => listener())
      backResultListeners.forEach((listener) => listener())
    },

    dispatchBack() {
      if (disposed) return false
      const top = [...entries.values()].reverse().find((entry) => entry.phase !== 'hidden')
      if (!top) return publishBackResult(false)
      if (top.backBehavior === 'passthrough') return publishBackResult(false)
      if (top.backBehavior === 'consume' || top.phase === 'exiting' || top.busy) {
        return publishBackResult(true)
      }

      const onBack = top.onBack
      if (!onBack) {
        throw new Error(`Overlay entry ${top.id} requires an onBack callback for dismiss behavior.`)
      }

      try {
        onBack()
      } finally {
        publishBackResult(true)
      }
      return true
    },

    updateThemeScope(
      scope: object,
      theme: OverlayEntry['theme'],
      renderThemeScope?: OverlayEntry['renderThemeScope'],
    ) {
      if (disposed) return
      const shouldUpdateRenderer = arguments.length >= 3
      let changed = false
      for (const [id, entry] of entries) {
        if (entry.themeScope !== scope) continue
        const themeChanged = !hasSameTheme(entry.theme, theme)
        const rendererChanged = shouldUpdateRenderer && entry.renderThemeScope !== renderThemeScope
        if (!themeChanged && !rendererChanged) continue
        entries.set(
          id,
          freezeEntry({
            ...entry,
            ...(themeChanged ? { theme } : {}),
            ...(shouldUpdateRenderer ? { renderThemeScope } : {}),
          }),
        )
        changed = true
      }
      if (changed) publishEntries()

      let portalsChanged = false
      for (const [id, entry] of portalEntries) {
        if (entry.themeScope !== scope) continue
        const themeChanged = !hasSameTheme(entry.theme, theme)
        const rendererChanged = shouldUpdateRenderer && entry.renderThemeScope !== renderThemeScope
        if (!themeChanged && !rendererChanged) continue
        portalEntries.set(
          id,
          Object.freeze({
            ...entry,
            ...(themeChanged ? { theme } : {}),
            ...(shouldUpdateRenderer ? { renderThemeScope } : {}),
          }),
        )
        portalsChanged = true
      }
      if (portalsChanged) publishPortals()
    },

    subscribeBackResult(listener: () => void) {
      backResultListeners.add(listener)
      return () => backResultListeners.delete(listener)
    },

    getBackResultSnapshot() {
      return backResultSnapshot
    },
  }
}
