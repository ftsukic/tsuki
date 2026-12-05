import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ColorValue } from 'react-native'
import type { ReactNode } from 'react'
import type { ButtonVariant } from '../button/types'
import type { ClassNames } from '../types'

export type RadioValue = string | number
export type RadioShape = 'dot' | 'round' | 'square'
export type RadioVariant = 'default' | 'button'
export type RadioLabelPosition = 'left' | 'right'
export type RadioDirection = 'vertical' | 'horizontal'
export type RadioButtonLayout = 'intrinsic' | 'equal'

export type RadioClassNames = ClassNames<'root' | 'indicator' | 'dot' | 'label'>

export interface RadioStyles {
  root?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  dot?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
}

export interface RadioProps extends Omit<
  PressableProps,
  'children' | 'style' | 'className' | 'disabled'
> {
  children?: ReactNode
  value?: RadioValue
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  iconSize?: number
  shape?: RadioShape
  labelPosition?: RadioLabelPosition
  variant?: RadioVariant
  buttonVariant?: ButtonVariant
  checkedColor?: ColorValue
  onChange?: (checked: boolean) => void
  className?: string
  classNames?: RadioClassNames
  style?: StyleProp<ViewStyle>
  styles?: RadioStyles
}

export interface RadioOption {
  value: RadioValue
  label: ReactNode
  disabled?: boolean
}

export type RadioGroupClassNames = ClassNames<'root'>

export interface RadioGroupStyles {
  root?: StyleProp<ViewStyle>
}

export interface RadioGroupProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  options?: readonly RadioOption[]
  value?: RadioValue
  defaultValue?: RadioValue
  disabled?: boolean
  shape?: RadioShape
  labelPosition?: RadioLabelPosition
  variant?: RadioVariant
  buttonVariant?: ButtonVariant
  direction?: RadioDirection
  gap?: number
  buttonLayout?: RadioButtonLayout
  buttonColumns?: number
  onChange?: (value: RadioValue) => void
  className?: string
  classNames?: RadioGroupClassNames
  style?: StyleProp<ViewStyle>
  styles?: RadioGroupStyles
}
