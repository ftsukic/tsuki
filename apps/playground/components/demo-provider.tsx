import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react'
import { useColorScheme } from 'react-native'
import { PortalProvider } from 'react-native-teleport'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { TsukiProvider } from '@ftsukic/tsuki'
import type { ThemeTypographyConfig } from '@tsuki-v2/theme/types'
import { renderThemeScope } from './v2-theme-scope'

type ThemeMode = 'system' | 'light' | 'dark'
export type FontScalePreset = 'regular' | 'large' | 'larger' | 'largest' | 'platform'
export type FontFamilyPreset = 'system' | 'monospace' | 'serif'

const FONT_SCALE_VALUES: Record<Exclude<FontScalePreset, 'platform'>, number> = {
  regular: 1,
  large: 1.125,
  larger: 1.25,
  largest: 1.375,
}

const DemoThemeContext = createContext<{
  mode: ThemeMode
  dark: boolean
  setMode: (mode: ThemeMode) => void
  fontScalePreset: FontScalePreset
  setFontScalePreset: (preset: FontScalePreset) => void
  fontFamilyPreset: FontFamilyPreset
  setFontFamilyPreset: (preset: FontFamilyPreset) => void
  typography: ThemeTypographyConfig
} | null>(null)

export function DemoProvider({ children }: PropsWithChildren) {
  const scheme = useColorScheme()
  const [mode, setMode] = useState<ThemeMode>('system')
  const [fontScalePreset, setFontScalePreset] = useState<FontScalePreset>('regular')
  const [fontFamilyPreset, setFontFamilyPreset] = useState<FontFamilyPreset>('system')
  const dark = mode === 'system' ? scheme === 'dark' : mode === 'dark'
  const typography = useMemo<ThemeTypographyConfig>(() => {
    const fontScale =
      fontScalePreset === 'platform'
        ? { ios: 1.06, default: 1 }
        : FONT_SCALE_VALUES[fontScalePreset]
    const fontFamily =
      fontFamilyPreset === 'system'
        ? undefined
        : fontFamilyPreset === 'monospace'
          ? {
              ios: 'Menlo',
              android: 'monospace',
              web: 'monospace',
              harmony: 'monospace',
              default: 'monospace',
            }
          : { ios: 'Georgia', android: 'serif', web: 'serif', harmony: 'serif', default: 'serif' }
    return { fontScale, fontFamily }
  }, [fontFamilyPreset, fontScalePreset])
  return (
    <DemoThemeContext.Provider
      value={{
        mode,
        dark,
        setMode,
        fontScalePreset,
        setFontScalePreset,
        fontFamilyPreset,
        setFontFamilyPreset,
        typography,
      }}
    >
      <KeyboardProvider preload={false}>
        <PortalProvider>
          <SafeAreaProvider>
            <TsukiProvider
              renderThemeScope={renderThemeScope}
              scheme={dark ? 'dark' : 'light'}
              theme={{ typography }}
            >
              {children}
            </TsukiProvider>
          </SafeAreaProvider>
        </PortalProvider>
      </KeyboardProvider>
    </DemoThemeContext.Provider>
  )
}

export function useDemoTheme() {
  const theme = useContext(DemoThemeContext)
  if (!theme) throw new Error('useDemoTheme 需要在 DemoProvider 中使用。')
  return theme
}
