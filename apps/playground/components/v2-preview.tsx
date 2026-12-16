import { useMemo } from 'react'
import type { PropsWithChildren } from 'react'
import { View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { VariableContextProvider } from 'nativewind'
import { serializeTheme, useTsukiTheme } from '../../../packages/tsuki/src'
import { toNativeWindVariables } from './v2-theme-scope'

export { renderThemeScope } from './v2-theme-scope'

export function V2ThemeVariables({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const theme = useTsukiTheme()
  const variables = useMemo(() => toNativeWindVariables(serializeTheme(theme)), [theme])
  return (
    <VariableContextProvider value={variables}>
      <View style={[{ backgroundColor: theme.semantic.colorBackground }, style]}>{children}</View>
    </VariableContextProvider>
  )
}

export function V2Preview({ children }: PropsWithChildren) {
  return <V2ThemeVariables style={{ flex: 1 }}>{children}</V2ThemeVariables>
}
