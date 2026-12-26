import { Platform, StyleSheet } from 'react-native'
import type { StyleProp, TextStyle } from 'react-native'
import { isHarmony } from './harmony/is-harmony'

/** Normalizes a single-line React Native TextInput for vertical alignment. */
export function getSingleLineTextInputStyle(
  style: StyleProp<TextStyle>,
  themeFontSize = 16,
  designHeight?: number,
): StyleProp<TextStyle> {
  if (Platform.OS === 'web') return style

  const flattenedStyle = StyleSheet.flatten(style) ?? {}
  const {
    lineHeight: _lineHeight,
    padding,
    paddingTop,
    paddingBottom,
    paddingVertical,
    paddingHorizontal,
    paddingLeft,
    paddingRight,
    ...safeStyle
  } = flattenedStyle

  if (Platform.OS === 'ios') {
    const fontSize =
      typeof flattenedStyle.fontSize === 'number' && flattenedStyle.fontSize > 0
        ? flattenedStyle.fontSize
        : typeof themeFontSize === 'number' && themeFontSize > 0
          ? themeFontSize
          : 16
    const lineHeight = Math.ceil(fontSize * 1.25)
    const frameHeight =
      typeof designHeight === 'number' && designHeight > 0
        ? designHeight
        : typeof flattenedStyle.height === 'number' && flattenedStyle.height > 0
          ? flattenedStyle.height
          : lineHeight

    return {
      ...safeStyle,
      height: frameHeight,
      lineHeight,
      paddingTop: 0,
      paddingBottom: 0,
      paddingHorizontal: paddingHorizontal ?? padding,
      paddingLeft: paddingLeft ?? paddingHorizontal ?? padding,
      paddingRight: paddingRight ?? paddingHorizontal ?? padding,
    }
  }

  if (isHarmony()) {
    const fontSize =
      typeof flattenedStyle.fontSize === 'number' && flattenedStyle.fontSize > 0
        ? flattenedStyle.fontSize
        : typeof themeFontSize === 'number' && themeFontSize > 0
          ? themeFontSize
          : 16
    const lineHeight =
      typeof flattenedStyle.lineHeight === 'number' && flattenedStyle.lineHeight > 0
        ? flattenedStyle.lineHeight
        : Math.ceil(fontSize * 1.25)
    const explicitHeight =
      typeof flattenedStyle.height === 'number' && flattenedStyle.height > 0
        ? flattenedStyle.height
        : undefined
    const designHeightValue =
      typeof designHeight === 'number' && designHeight > 0 ? designHeight : undefined
    const minHeight =
      typeof flattenedStyle.minHeight === 'number' && flattenedStyle.minHeight > 0
        ? flattenedStyle.minHeight
        : undefined
    const frameHeight = explicitHeight ?? designHeightValue ?? minHeight
    const normalizedHeight =
      explicitHeight ?? (flattenedStyle.height === '100%' ? designHeightValue : undefined)
    const hasExplicitVerticalPadding =
      padding !== undefined ||
      paddingVertical !== undefined ||
      paddingTop !== undefined ||
      paddingBottom !== undefined
    const centeredPadding =
      frameHeight === undefined ? 0 : Math.max(0, (frameHeight - lineHeight) / 2)
    const defaultVerticalPadding = hasExplicitVerticalPadding ? 0 : centeredPadding

    return {
      ...safeStyle,
      ...(normalizedHeight === undefined ? {} : { height: normalizedHeight }),
      lineHeight,
      paddingTop: paddingTop ?? paddingVertical ?? padding ?? defaultVerticalPadding,
      paddingBottom: paddingBottom ?? paddingVertical ?? padding ?? defaultVerticalPadding,
      paddingHorizontal: paddingHorizontal ?? padding,
      paddingLeft: paddingLeft ?? paddingHorizontal ?? padding ?? 0,
      paddingRight: paddingRight ?? paddingHorizontal ?? padding ?? 0,
    }
  }

  return {
    ...safeStyle,
    // Android keeps the existing normalization; native props center the line.
    lineHeight: undefined,
    paddingTop: paddingTop ?? paddingVertical ?? padding ?? 0,
    paddingBottom: paddingBottom ?? paddingVertical ?? padding ?? 0,
    paddingHorizontal: paddingHorizontal ?? padding,
    paddingLeft: paddingLeft ?? paddingHorizontal ?? padding ?? 0,
    paddingRight: paddingRight ?? paddingHorizontal ?? padding ?? 0,
  }
}

/** Normalizes an iOS single-line input backed by a native UITextField. */
export function getNativeSingleLineTextInputStyle(
  style: StyleProp<TextStyle>,
  themeFontSize = 16,
  designHeight?: number,
): StyleProp<TextStyle> {
  if (Platform.OS !== 'ios') return getSingleLineTextInputStyle(style, themeFontSize, designHeight)

  const flattenedStyle = StyleSheet.flatten(style) ?? {}
  const {
    lineHeight: _lineHeight,
    padding,
    paddingVertical: _paddingVertical,
    paddingTop: _paddingTop,
    paddingBottom: _paddingBottom,
    paddingHorizontal,
    paddingLeft,
    paddingRight,
    textAlignVertical: _textAlignVertical,
    includeFontPadding: _includeFontPadding,
    textTransform: _textTransform,
    verticalAlign: _verticalAlign,
    ...safeStyle
  } = flattenedStyle

  return {
    ...safeStyle,
    lineHeight: undefined,
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: paddingHorizontal ?? padding,
    paddingLeft: paddingLeft ?? paddingHorizontal ?? padding,
    paddingRight: paddingRight ?? paddingHorizontal ?? padding,
  }
}
