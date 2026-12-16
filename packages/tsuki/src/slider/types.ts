import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { SliderThemeTokens } from '../theme/types'

export type SliderSlot = 'root' | 'rail' | 'track' | 'thumb' | 'mark' | 'markLabel'
export type SliderClassNames = ClassNames<SliderSlot>

export interface SliderStyles {
  root?: StyleProp<ViewStyle>
  rail?: StyleProp<ViewStyle>
  track?: StyleProp<ViewStyle>
  thumb?: StyleProp<ViewStyle>
  mark?: StyleProp<ViewStyle>
  markLabel?: StyleProp<TextStyle>
}

export interface SliderThumbState {
  value: number
  dragging: boolean
  disabled: boolean
  readOnly: boolean
}

export interface SliderProps extends Omit<ViewProps, 'children' | 'style' | 'onChange'> {
  /** Controlled value. The displayed value is clamped to `min`..`max`. */
  value?: number
  /** Initial value in uncontrolled mode. Defaults to `min`. */
  defaultValue?: number
  /** Lower bound. Defaults to `0`. */
  min?: number
  /** Upper bound. Defaults to `100`. */
  max?: number
  /** Positive increment from `min`. The `max` endpoint is always selectable. */
  step?: number
  /** Disable interaction and render at 40% opacity. */
  disabled?: boolean
  /** Prevent user interaction without changing visual opacity. */
  readOnly?: boolean
  /** Reverse the direction so `min` is on the right. */
  reverse?: boolean
  /** Show the filled portion between `min` and the current value. */
  included?: boolean
  /** Marks keyed by numeric value. Falsy labels render only the mark point. */
  marks?: Record<number, ReactNode>
  /** Tint for the filled track portion. Defaults to `semantic.colorPrimary`. */
  color?: ColorValue
  /** Background color for the track rail. Defaults to `semantic.colorFillStrong`. */
  trackColor?: ColorValue
  /** Called whenever the value changes during dragging, tapping, or accessibility actions. */
  onChange?: (value: number) => void
  /** Called after a successful gesture or accessibility adjustment changes the value. */
  onChangeComplete?: (value: number) => void
  /** Custom thumb content. The container remains sized by the `thumbSize` token. */
  renderThumb?: (state: SliderThumbState) => ReactNode
  className?: string
  classNames?: SliderClassNames
  style?: StyleProp<ViewStyle>
  styles?: SliderStyles
}
