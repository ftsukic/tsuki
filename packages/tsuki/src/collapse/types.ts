import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { CollapseThemeTokens } from '../theme/types'

export type CollapseName = string | number
export type CollapseValue = CollapseName | readonly CollapseName[]
export type CollapseSlot = 'root'
export type CollapseClassNames = ClassNames<CollapseSlot>

export interface CollapseStyles {
  root?: StyleProp<ViewStyle>
}

export interface CollapseProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  value?: CollapseValue
  defaultValue?: CollapseValue
  accordion?: boolean
  bordered?: boolean
  onChange?: (value: CollapseValue) => void
  className?: string
  classNames?: CollapseClassNames
  style?: StyleProp<ViewStyle>
  styles?: CollapseStyles
}

export type CollapseItemSlot =
  'root' | 'header' | 'leading' | 'title' | 'value' | 'arrow' | 'body' | 'content'
export type CollapseItemClassNames = ClassNames<CollapseItemSlot>

export interface CollapseItemStyles {
  root?: StyleProp<ViewStyle>
  header?: StyleProp<ViewStyle>
  leading?: StyleProp<ViewStyle>
  title?: StyleProp<TextStyle>
  value?: StyleProp<TextStyle>
  arrow?: StyleProp<ViewStyle>
  body?: StyleProp<ViewStyle>
  content?: StyleProp<TextStyle>
}

export interface CollapseItemProps extends Omit<
  PressableProps,
  'children' | 'disabled' | 'onPress' | 'style' | 'className'
> {
  name: CollapseName
  title: ReactNode
  value?: ReactNode
  icon?: ReactNode
  disabled?: boolean
  showArrow?: boolean
  children?: ReactNode
  className?: string
  classNames?: CollapseItemClassNames
  style?: StyleProp<ViewStyle>
  styles?: CollapseItemStyles
}
