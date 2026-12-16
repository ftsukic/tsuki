import {
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { OverlayRegistryContext } from '../overlay/context'
import { useOverlayAccessibilityFocus } from '../overlay/accessibility/use-overlay-accessibility-focus'
import { OverlayThemeBridge } from '../overlay/theme-bridge'
import { OverlayEntryTransition } from '../overlay/transition'
import type { OverlayEntry, PortalEntry } from '../overlay/types'
import { PortalHostGeometryContext } from './context'
import { PortalEntryLayer } from './portal-layer'

export interface PortalHostProps extends Omit<ViewProps, 'children' | 'pointerEvents'> {
  name: string
}

/** Registers a local View target for Portal entries in the current Tsuki root. */
export function PortalHost({ name, style, testID, onLayout, ...viewProps }: PortalHostProps) {
  const registry = useContext(OverlayRegistryContext)
  const hostRef = useRef<View>(null)
  const host = useRef<object>({}).current
  const [layoutVersion, setLayoutVersion] = useState(0)
  const lastLayoutRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null)

  if (!registry) throw new Error('PortalHost must be used inside a root TsukiProvider.')
  if (!name.trim() || name === 'root') {
    throw new Error('PortalHost names must be non-empty and cannot use the reserved name "root".')
  }

  const portalEntries = useSyncExternalStore(
    registry.subscribePortals,
    registry.getPortalSnapshot,
    registry.getPortalSnapshot,
  )
  const activeRegistration = useSyncExternalStore(
    registry.subscribePortalHosts,
    () => registry.getPortalHostSnapshot(name),
    () => registry.getPortalHostSnapshot(name),
  )
  const isActiveHost = activeRegistration?.host === host
  const overlayEntries = useSyncExternalStore(
    registry.subscribe,
    registry.getSnapshot,
    registry.getSnapshot,
  ).filter((entry) => entry.host === name)
  const namedPortalEntries = portalEntries.filter((entry) => entry.host === name)
  const overlayIndexById = new Map(overlayEntries.map((entry, index) => [entry.id, index]))
  const accessibility = useOverlayAccessibilityFocus(registry, overlayEntries)
  const modalBoundary = overlayEntries[accessibility.boundaryIndex]
  const modalBoundaryOrder = modalBoundary?.order
  const hasHigherNonModal =
    modalBoundary !== undefined &&
    (overlayEntries
      .slice(accessibility.boundaryIndex + 1)
      .some((entry) => entry.phase !== 'hidden' && entry.accessibility.mode === 'non-modal') ||
      namedPortalEntries.some((entry) => entry.order > modalBoundary.order))
  const orderedEntries = [
    ...overlayEntries.map((entry) => ({ kind: 'overlay' as const, entry })),
    ...namedPortalEntries.map((entry) => ({ kind: 'portal' as const, entry })),
  ].sort((left, right) => left.entry.order - right.entry.order)
  const hostGeometry = useMemo(() => ({ ref: hostRef, layoutVersion }), [hostRef, layoutVersion])
  const handleLayout = useCallback(
    (event: Parameters<NonNullable<ViewProps['onLayout']>>[0]) => {
      const { x, y, width, height } = event.nativeEvent.layout
      const current = lastLayoutRef.current
      if (
        !current ||
        Math.abs(current.x - x) >= 0.5 ||
        Math.abs(current.y - y) >= 0.5 ||
        Math.abs(current.width - width) >= 0.5 ||
        Math.abs(current.height - height) >= 0.5
      ) {
        lastLayoutRef.current = { x, y, width, height }
        setLayoutVersion((version) => version + 1)
      }
      onLayout?.(event)
    },
    [onLayout],
  )

  useLayoutEffect(() => {
    const registration = registry.registerPortalHost(name, host)
    return () => {
      registry.unregisterPortalHost(registration)
    }
  }, [host, name, registry])

  return (
    <PortalHostGeometryContext.Provider value={hostGeometry}>
      <View
        {...viewProps}
        collapsable={false}
        onLayout={handleLayout}
        pointerEvents="box-none"
        ref={hostRef}
        style={[styles.host, style]}
        testID={testID ?? `tsuki-portal-host-${name}`}
      >
        {isActiveHost
          ? orderedEntries.map((renderEntry, stackIndex) => {
              if (renderEntry.kind === 'portal') {
                const isolated =
                  modalBoundaryOrder !== undefined && renderEntry.entry.order < modalBoundaryOrder
                return (
                  <PortalEntryLayer
                    accessibilityHidden={isolated}
                    entry={renderEntry.entry as PortalEntry}
                    key={`portal-${renderEntry.entry.id}`}
                    zIndex={stackIndex + 1}
                  />
                )
              }

              const entry = renderEntry.entry as OverlayEntry
              const index = overlayIndexById.get(entry.id) ?? 0
              const modalBoundaryEntry = index === accessibility.boundaryIndex
              const isolated =
                entry.phase === 'hidden' ||
                (accessibility.boundaryIndex !== -1 && index < accessibility.boundaryIndex)
              return (
                <View
                  key={entry.id}
                  accessibilityElementsHidden={isolated}
                  accessibilityViewIsModal={modalBoundaryEntry && !hasHigherNonModal}
                  accessible={false}
                  importantForAccessibility={isolated ? 'no-hide-descendants' : 'auto'}
                  onLayout={accessibility.getLayoutHandler(entry.id)}
                  pointerEvents="box-none"
                  ref={accessibility.getContainerRef(entry.id)}
                  style={[styles.layer, { zIndex: stackIndex + 1, elevation: stackIndex + 1 }]}
                  testID={`tsuki-overlay-layer-${entry.id}`}
                >
                  <OverlayThemeBridge
                    renderThemeScope={entry.renderThemeScope}
                    theme={entry.theme}
                    themeScope={entry.themeScope}
                  >
                    <OverlayEntryTransition entry={entry} registry={registry} />
                  </OverlayThemeBridge>
                </View>
              )
            })
          : null}
      </View>
    </PortalHostGeometryContext.Provider>
  )
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    elevation: 100,
  },
  layer: {
    ...StyleSheet.absoluteFill,
  },
})
