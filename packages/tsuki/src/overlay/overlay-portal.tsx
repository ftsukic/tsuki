import { useContext, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ThemeContext, ThemeScopeRendererContext } from '../theme/context'
import { OverlayRegistryContext, OverlayThemeScopeContext } from './context'
import type { OverlayTransitionConfig } from './transition/types'
import type { OverlayAccessibilityConfig, OverlayBackBehavior, OverlayRegistry } from './types'
import { useStrictUnmountCleanup } from './use-strict-mount-cleanup'

export interface OverlayPortalProps {
  host?: string
  visible: boolean
  ready?: boolean
  backBehavior: OverlayBackBehavior
  onBack?: () => void
  onEntered?: () => void
  onExited?: () => void
  busy?: boolean
  transition?: OverlayTransitionConfig
  accessibility?: OverlayAccessibilityConfig
  mask?: ReactNode
  children?: ReactNode
}

interface OverlayPortalEntry {
  registry: OverlayRegistry
  id: number
}

/** Internal declarative bridge into the Overlay Registry owned by the current React Root. */
export function OverlayPortal({
  host = 'root',
  visible,
  ready = true,
  backBehavior,
  onBack,
  onEntered,
  onExited,
  busy = false,
  transition,
  accessibility,
  mask,
  children,
}: OverlayPortalProps) {
  const registry = useContext(OverlayRegistryContext)
  const themeContext = useContext(OverlayThemeScopeContext)
  const theme = useContext(ThemeContext)
  const contextRenderer = useContext(ThemeScopeRendererContext)
  const entryRef = useRef<OverlayPortalEntry | null>(null)

  if (!registry || !themeContext) {
    throw new Error('OverlayPortal must be used inside a root TsukiProvider.')
  }
  if (!host.trim()) throw new Error('OverlayPortal host must be a non-empty string.')

  const { themeScope } = themeContext
  const renderThemeScope = contextRenderer ?? themeContext.renderThemeScope

  useLayoutEffect(() => {
    const previousEntry = entryRef.current
    if (previousEntry && previousEntry.registry !== registry) {
      previousEntry.registry.unmount(previousEntry.id)
      entryRef.current = null
    }

    const entry = entryRef.current
    if (visible) {
      const patch = {
        content: children,
        host,
        theme,
        themeScope,
        renderThemeScope,
        mask,
        transition,
        accessibility,
        visible,
        ready,
        busy,
        backBehavior,
        onBack,
        onEntered,
        onExited,
      }
      if (entry && !registry.update(entry.id, patch)) entryRef.current = null

      if (!entryRef.current) {
        const id = registry.mount({
          ...patch,
          theme,
          themeScope,
        })
        entryRef.current = { registry, id }
      }
    } else if (
      entry &&
      !registry.update(entry.id, {
        content: children,
        host,
        theme,
        themeScope,
        renderThemeScope,
        mask,
        transition,
        accessibility,
        busy,
        backBehavior,
        onBack,
        onEntered,
        onExited,
        ready,
        visible: false,
      })
    ) {
      // completeExit removes entries from the Registry while this Portal may stay mounted.
      entryRef.current = null
    }
  }, [
    accessibility,
    backBehavior,
    busy,
    children,
    host,
    mask,
    onBack,
    onEntered,
    onExited,
    ready,
    renderThemeScope,
    registry,
    theme,
    themeScope,
    transition,
    visible,
  ])

  useStrictUnmountCleanup(
    () => {
      const owned = entryRef.current
      if (!owned) return
      owned.registry.unmount(owned.id)
      entryRef.current = null
    },
    [registry],
    'layout',
  )

  return null
}
