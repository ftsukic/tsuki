import type { ReactNode } from 'react'
import type {
  ColorValue,
  PressableProps,
  StyleProp,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import type { ClassNames } from '../types'
export type { BottomBarThemeTokens } from '../theme/types'

export type BottomBarSlot = 'root' | 'content'
export type BottomBarClassNames = ClassNames<BottomBarSlot>

export interface BottomBarStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
}

export interface BottomBarProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  safeAreaInsetBottom?: boolean
  bordered?: boolean
  backgroundColor?: ColorValue
  className?: string
  classNames?: BottomBarClassNames
  style?: StyleProp<ViewStyle>
  styles?: BottomBarStyles
}

export type BottomBarItemSlot = 'root' | 'icon' | 'label' | 'badge'
export type BottomBarItemClassNames = ClassNames<BottomBarItemSlot>

export interface BottomBarItemStyles {
  root?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  badge?: StyleProp<ViewStyle>
}

export interface BottomBarItemProps extends Omit<
  PressableProps,
  'children' | 'style' | 'className'
> {
  icon?: ReactNode
  activeIcon?: ReactNode
  label?: ReactNode
  active?: boolean
  badge?: number | string | boolean
  badgeMax?: number
  activeColor?: ColorValue
  inactiveColor?: ColorValue
  disabled?: boolean
  className?: string
  classNames?: BottomBarItemClassNames
  style?: StyleProp<ViewStyle>
  styles?: BottomBarItemStyles
}
