import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { ProgressThemeTokens } from '../theme/types'

export type ProgressType = 'line' | 'circle'
export type ProgressStatus = 'normal' | 'success' | 'warning' | 'danger'
export type ProgressStrokeLinecap = 'round' | 'square'
export type ProgressSlot = 'root' | 'rail' | 'track' | 'pivot' | 'pivotText' | 'circle'
export type ProgressClassNames = ClassNames<ProgressSlot>

export interface ProgressStyles {
  root?: StyleProp<ViewStyle>
  rail?: StyleProp<ViewStyle>
  track?: StyleProp<ViewStyle>
  pivot?: StyleProp<ViewStyle>
  pivotText?: StyleProp<TextStyle>
  circle?: StyleProp<ViewStyle>
}

export interface ProgressProps extends Omit<
  ViewProps,
  'accessibilityRole' | 'accessibilityValue' | 'children' | 'style' | 'className'
> {
  /** Progress value, clamped to the inclusive range 0..100. */
  percentage?: number
  /** Render a horizontal bar or circular indicator. */
  type?: ProgressType
  /** Semantic progress color. Explicit `color` takes precedence. */
  status?: ProgressStatus
  /** Progress portion color. */
  color?: ColorValue
  /** Track color. Defaults to `semantic.colorFillStrong`. */
  trackColor?: ColorValue
  /** Line height or circle stroke width, depending on `type`. */
  strokeWidth?: number
  /** Line cap shape for the progress portion. */
  strokeLinecap?: ProgressStrokeLinecap
  /** Circle diameter. Ignored for line progress. */
  size?: number
  /** Whether to render the percentage or custom pivot text. */
  showPivot?: boolean
  /** Text rendered in place of the default `${percentage}%` label. */
  pivotText?: ReactNode
  /** Pivot text color. Defaults to the resolved progress color. */
  pivotColor?: ColorValue
  className?: string
  classNames?: ProgressClassNames
  style?: StyleProp<ViewStyle>
  styles?: ProgressStyles
}
