import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type LoadingType = 'circular' | 'spinner'

export type LoadingClassNames = ClassNames<'root' | 'indicator' | 'text'>

export interface LoadingStyles {
  root?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
}

export interface LoadingProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  type?: LoadingType
  size?: number
  color?: ColorValue
  vertical?: boolean
  textColor?: ColorValue
  textSize?: number
  className?: string
  classNames?: LoadingClassNames
  style?: StyleProp<ViewStyle>
  styles?: LoadingStyles
}
