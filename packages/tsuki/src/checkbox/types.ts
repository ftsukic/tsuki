import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ColorValue } from 'react-native'
import type { ReactNode } from 'react'
import type { ButtonVariant } from '../button/types'
import type { ClassNames } from '../types'

export type CheckboxValue = string | number
export type CheckboxShape = 'square' | 'round'
export type CheckboxVariant = 'default' | 'button'
export type CheckboxLabelPosition = 'left' | 'right'
export type CheckboxDirection = 'vertical' | 'horizontal'
export type CheckboxButtonLayout = 'intrinsic' | 'equal'

export type CheckboxClassNames = ClassNames<'root' | 'indicator' | 'label'>

export interface CheckboxStyles {
  root?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
}

export interface CheckboxProps extends Omit<
  PressableProps,
  'children' | 'style' | 'className' | 'disabled'
> {
  children?: ReactNode
  value?: CheckboxValue
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  iconSize?: number
  shape?: CheckboxShape
  labelPosition?: CheckboxLabelPosition
  variant?: CheckboxVariant
  buttonVariant?: ButtonVariant
  checkedColor?: ColorValue
  onChange?: (checked: boolean) => void
  className?: string
  classNames?: CheckboxClassNames
  style?: StyleProp<ViewStyle>
  styles?: CheckboxStyles
}

export interface CheckboxOption {
  value: CheckboxValue
  label: ReactNode
  disabled?: boolean
}

export type CheckboxGroupClassNames = ClassNames<'root'>

export interface CheckboxGroupStyles {
  root?: StyleProp<ViewStyle>
}

export interface CheckboxGroupProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  options?: readonly CheckboxOption[]
  value?: CheckboxValue[]
  defaultValue?: CheckboxValue[]
  disabled?: boolean
  shape?: CheckboxShape
  labelPosition?: CheckboxLabelPosition
  variant?: CheckboxVariant
  buttonVariant?: ButtonVariant
  direction?: CheckboxDirection
  gap?: number
  buttonLayout?: CheckboxButtonLayout
  buttonColumns?: number
  max?: number
  onChange?: (value: CheckboxValue[]) => void
  className?: string
  classNames?: CheckboxGroupClassNames
  style?: StyleProp<ViewStyle>
  styles?: CheckboxGroupStyles
}

export interface CheckboxGroupToggleAllOptions {
  checked?: boolean
  skipDisabled?: boolean
}

export interface CheckboxGroupRef {
  toggleAll: (options?: boolean | CheckboxGroupToggleAllOptions) => void
}
