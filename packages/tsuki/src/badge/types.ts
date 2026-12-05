import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type BadgeOffset = readonly [number, number]

export type BadgeClassNames = ClassNames<'root' | 'indicator' | 'content'>

export interface BadgeStyles {
  root?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  content?: StyleProp<TextStyle>
}

export interface BadgeProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  count?: number
  text?: ReactNode
  dot?: boolean
  maxCount?: number
  showZero?: boolean
  color?: ColorValue
  bordered?: boolean
  offset?: BadgeOffset
  className?: string
  classNames?: BadgeClassNames
  style?: StyleProp<ViewStyle>
  styles?: BadgeStyles
}
