import { useContext, useMemo } from 'react'
import type { PropsWithChildren } from 'react'
import { OverlayThemeScopeContext } from './context'
import { ThemeContext, ThemeScopeRendererContext } from '../theme/context'
import { serializeTheme } from '../theme/serialize-theme'
import type { ResolvedTheme, ThemeScopeRenderer } from '../theme/types'

export function OverlayThemeBridge({
  children,
  theme,
  themeScope,
  renderThemeScope: providedRenderer,
}: PropsWithChildren<{
  theme: ResolvedTheme
  themeScope?: object
  renderThemeScope?: ThemeScopeRenderer
}>) {
  const inheritedThemeScope = useContext(OverlayThemeScopeContext)
  const inheritedRenderer = useContext(ThemeScopeRendererContext)
  const renderThemeScope = providedRenderer ?? inheritedRenderer
  const themeScopeValue = useMemo(
    () =>
      inheritedThemeScope
        ? {
            ...inheritedThemeScope,
            theme,
            themeScope: themeScope ?? inheritedThemeScope.themeScope,
            renderThemeScope,
          }
        : null,
    [inheritedThemeScope, renderThemeScope, theme, themeScope],
  )
  const variables = useMemo(() => serializeTheme(theme), [theme])
  const rendered = renderThemeScope
    ? renderThemeScope({ theme, variables, kind: 'overlay', children })
    : children

  return (
    <ThemeScopeRendererContext.Provider value={renderThemeScope}>
      <ThemeContext.Provider value={theme}>
        <OverlayThemeScopeContext.Provider value={themeScopeValue}>
          {rendered}
        </OverlayThemeScopeContext.Provider>
      </ThemeContext.Provider>
    </ThemeScopeRendererContext.Provider>
  )
}
