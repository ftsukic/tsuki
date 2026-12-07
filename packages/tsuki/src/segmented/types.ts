import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type SegmentedValue = string | number
export type SegmentedSize = 'small' | 'medium' | 'large'

export interface SegmentedOption {
  label: ReactNode
  value: SegmentedValue
  disabled?: boolean
  icon?: ReactNode
  /** Accessible name for an option whose visible label does not name it. */
  accessibilityLabel?: string
}

export type SegmentedOptionInput = SegmentedValue | SegmentedOption

export type SegmentedClassNames = ClassNames<
  | 'root'
  | 'indicator'
  | 'option'
  | 'selectedOption'
  | 'disabledOption'
  | 'icon'
  | 'label'
  | 'selectedLabel'
  | 'disabledLabel'
>

export interface SegmentedStyles {
  root?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  option?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  selectedLabel?: StyleProp<TextStyle>
  disabledLabel?: StyleProp<TextStyle>
}

export interface SegmentedProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  options: readonly SegmentedOptionInput[]
  value?: SegmentedValue
  defaultValue?: SegmentedValue
  onChange?: (value: SegmentedValue) => void
  size?: SegmentedSize
  block?: boolean
  disabled?: boolean
  className?: string
  classNames?: SegmentedClassNames
  style?: StyleProp<ViewStyle>
  styles?: SegmentedStyles
}
