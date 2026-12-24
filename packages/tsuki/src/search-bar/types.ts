import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type SearchBarShape = 'square' | 'round'

export type SearchBarSlot =
  | 'root'
  | 'container'
  | 'content'
  | 'prefix'
  | 'input'
  | 'suffix'
  | 'clear'
  | 'cancel'
  | 'cancelText'

export type SearchBarClassNames = ClassNames<SearchBarSlot>

export interface SearchBarStyles {
  root?: StyleProp<ViewStyle>
  container?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  prefix?: StyleProp<ViewStyle>
  input?: StyleProp<TextStyle>
  suffix?: StyleProp<ViewStyle>
  clear?: StyleProp<ViewStyle>
  cancel?: StyleProp<ViewStyle>
  cancelText?: StyleProp<TextStyle>
}

export interface SearchBarRef {
  focus(): void
  blur(): void
  clear(): void
}

export interface SearchBarProps extends Omit<
  TextInputProps,
  'value' | 'defaultValue' | 'onChange' | 'onPress' | 'style' | 'className'
> {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onClear?: () => void
  onSubmit?: (value: string) => void
  onCancel?: () => void
  onPress?: PressableProps['onPress']
  shape?: SearchBarShape
  clearable?: boolean
  clearIcon?: ReactNode
  showCancel?: boolean
  cancelText?: string
  readOnly?: boolean
  align?: 'left' | 'center'
  disabled?: boolean
  prefix?: ReactNode | false
  suffix?: ReactNode | false
  className?: string
  classNames?: SearchBarClassNames
  style?: StyleProp<ViewStyle>
  styles?: SearchBarStyles
}
