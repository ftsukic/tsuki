import type { ReactNode } from 'react'
import type {
  GestureResponderEvent,
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native'
import type { ClassNames } from '../types'

export type TagVariant = 'solid' | 'soft' | 'outline'
export type TagTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
export type TagSize = 'small' | 'medium' | 'large'
export type TagShape = 'square' | 'round' | 'fillet'

export type TagClassNames = ClassNames<'root' | 'content' | 'icon' | 'close' | 'closeIcon'>

export interface TagStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<TextStyle>
  icon?: StyleProp<ViewStyle>
  close?: StyleProp<ViewStyle>
  closeIcon?: StyleProp<TextStyle>
}

export interface TagProps extends Omit<PressableProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  variant?: TagVariant
  tone?: TagTone
  size?: TagSize
  shape?: TagShape
  closable?: boolean
  closeAccessibilityLabel?: string
  onClose?: (event: GestureResponderEvent) => void
  icon?: ReactNode
  className?: string
  classNames?: TagClassNames
  style?: StyleProp<ViewStyle>
  styles?: TagStyles
}
