import type { ReactNode } from 'react'
import type { ImageSourcePropType, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types/style'

export type EmptyImagePreset = 'default' | 'search' | 'network' | 'error'

export type EmptyClassNames = ClassNames<'root' | 'image' | 'title' | 'description' | 'actions'>

export interface EmptyStyles {
  root?: StyleProp<ViewStyle>
  image?: StyleProp<ViewStyle>
  title?: StyleProp<TextStyle>
  description?: StyleProp<TextStyle>
  actions?: StyleProp<ViewStyle>
}

export interface EmptyProps extends Omit<ViewProps, 'children' | 'style'> {
  image?: EmptyImagePreset | ImageSourcePropType | ReactNode | null
  imageSize?: number | [number, number]
  imageAccessibilityLabel?: string
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  className?: string
  classNames?: EmptyClassNames
  style?: StyleProp<ViewStyle>
  styles?: EmptyStyles
}
