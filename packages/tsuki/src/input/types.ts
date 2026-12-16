import type { ReactNode } from 'react'
import type { TextInputProps, StyleProp, TextStyle, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type InputClassNames = ClassNames<
  'root' | 'input' | 'prefix' | 'suffix' | 'clear' | 'visibilityToggle' | 'count'
>

export interface InputCountInfo {
  count: number
  maxLength?: number
}

export interface InputStyles {
  root?: StyleProp<ViewStyle>
  input?: StyleProp<TextStyle>
  prefix?: StyleProp<ViewStyle>
  suffix?: StyleProp<ViewStyle>
  clear?: StyleProp<ViewStyle>
  visibilityToggle?: StyleProp<ViewStyle>
  count?: StyleProp<TextStyle>
}

export interface InputVisibilityToggleOptions {
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  iconRender?: (visible: boolean) => ReactNode
}

export interface InputProps extends Omit<TextInputProps, 'style' | 'className'> {
  bordered?: boolean
  disabled?: boolean
  error?: string
  prefix?: ReactNode
  suffix?: ReactNode
  /**
   * Show a clear action while editable and non-empty. Defaults to `true` for single-line inputs
   * and `false` for multiline inputs.
   */
  allowClear?: boolean | { clearIcon?: ReactNode }
  onClear?: () => void
  visibilityToggle?: boolean | InputVisibilityToggleOptions
  showCount?: boolean | ((info: InputCountInfo) => ReactNode)
  className?: string
  classNames?: InputClassNames
  style?: StyleProp<ViewStyle>
  styles?: InputStyles
}
