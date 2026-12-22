import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { ActionBarThemeTokens } from '../theme/types'

export type ActionBarSlot = 'root' | 'content'
export type ActionBarClassNames = ClassNames<ActionBarSlot>

export interface ActionBarStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
}

export interface ActionBarProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  safeAreaInsetBottom?: boolean
  bordered?: boolean
  shadow?: boolean
  gap?: number
  backgroundColor?: ColorValue
  className?: string
  classNames?: ActionBarClassNames
  style?: StyleProp<ViewStyle>
  styles?: ActionBarStyles
}
