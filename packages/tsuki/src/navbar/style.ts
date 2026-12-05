import type { ViewStyle } from 'react-native'

export function getNavbarInsetStyle(
  safeAreaInsetTop: boolean,
  topInset: number,
): ViewStyle | undefined {
  return safeAreaInsetTop && topInset > 0 ? { paddingTop: topInset } : undefined
}
