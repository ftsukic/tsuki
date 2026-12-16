import { createContext } from 'react'
import type { RefObject } from 'react'
import type { LayoutChangeEvent, View } from 'react-native'
import type { ResolvedTheme, ThemeScopeRenderer } from '../theme/types'
import type { OverlayRegistry } from './types'

export interface OverlayThemeScopeContextValue {
  theme: ResolvedTheme
  themeScope: object
  rootTheme: ResolvedTheme
  rootThemeScope: object
  renderThemeScope?: ThemeScopeRenderer
  rootRenderThemeScope?: ThemeScopeRenderer
}

export interface OverlayHostGeometryContextValue {
  hostEnabled: boolean
  setHostEnabled: (enabled: boolean) => void
  rootHostRef: RefObject<View | null>
  rootHostLayoutVersion: number
  onRootHostLayout: (event: LayoutChangeEvent) => void
}

export const OverlayRegistryContext = createContext<OverlayRegistry | null>(null)
export const OverlayThemeScopeContext = createContext<OverlayThemeScopeContextValue | null>(null)
export const OverlayHostGeometryContext = createContext<OverlayHostGeometryContextValue | null>(
  null,
)
