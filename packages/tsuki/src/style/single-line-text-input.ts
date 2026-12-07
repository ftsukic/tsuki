import { Platform, StyleSheet } from 'react-native'
import type { StyleProp, TextStyle } from 'react-native'

/**
 * Normalizes native single-line TextInput styles so the line box cannot shift
 * the text or cursor away from the field's vertical center.
 */
export function getSingleLineTextInputStyle(style: StyleProp<TextStyle>): StyleProp<TextStyle> {
  if (Platform.OS === 'web') return style

  const flattenedStyle = StyleSheet.flatten(style) ?? {}
  const {
    lineHeight: _lineHeight,
    paddingTop,
    paddingBottom,
    paddingVertical,
    ...safeStyle
  } = flattenedStyle

  return {
    ...safeStyle,
    // The undefined value is intentional: inline styles follow NativeWind's
    // className styles, so this also clears lineHeight from text-* / leading-*.
    lineHeight: undefined,
    ...(paddingTop !== undefined || paddingBottom !== undefined
      ? {
          paddingTop: paddingTop ?? paddingVertical ?? 0,
          paddingBottom: paddingBottom ?? paddingVertical ?? 0,
        }
      : { paddingVertical: paddingVertical ?? 0 }),
  }
}
