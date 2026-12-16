import { VariableContextProvider } from 'nativewind'
import type { ThemeScopeRenderer } from '../../../packages/tsuki/src'

const nativeWindVariablesCache = new WeakMap<
  Record<string, string>,
  Record<string, string | number>
>()

export function toNativeWindVariables(
  variables: Record<string, string>,
): Record<string, string | number> {
  const cached = nativeWindVariablesCache.get(variables)
  if (cached) return cached
  const resolved: Record<string, string | number> = {}
  for (const [key, value] of Object.entries(variables)) {
    resolved[key] = /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : value
  }
  nativeWindVariablesCache.set(variables, resolved)
  return resolved
}

export const renderThemeScope: ThemeScopeRenderer = ({ variables, children }) => (
  <VariableContextProvider value={toNativeWindVariables(variables)}>
    {children}
  </VariableContextProvider>
)
