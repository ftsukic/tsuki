import type { ResolvedTheme, ThemeVariables } from './types'

const UNITLESS_TOKENS = new Set(['disabledOpacity', 'opacity', 'fontScale', 'zIndex'])

function toKebabCase(value: string): string {
  return value.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`)
}

export function serializeTheme(theme: ResolvedTheme): ThemeVariables {
  const variables: Record<string, string> = {}

  for (const [token, value] of Object.entries(theme.semantic)) {
    variables[`--tsuki-${toKebabCase(token)}`] = value
  }

  for (const [component, tokens] of Object.entries(theme.components)) {
    for (const [token, value] of Object.entries(tokens)) {
      if (
        (component === 'Button' && (token === 'pressFeedback' || token === 'loadingType')) ||
        (component === 'SearchBar' && token === 'clearIcon')
      )
        continue
      variables[`--tsuki-${component.toLowerCase()}-${toKebabCase(token)}`] =
        typeof value === 'number' && !UNITLESS_TOKENS.has(token)
          ? token === 'rotate'
            ? `${value}deg`
            : token === 'animationDuration' || token === 'duration'
              ? `${value}ms`
              : `${value}px`
          : String(value)
    }
  }

  return variables as ThemeVariables
}
