import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type NavbarAlign = 'center' | 'left'

export type NavbarClassNames = ClassNames<
  | 'root'
  | 'bar'
  | 'left'
  | 'right'
  | 'title'
  | 'titleText'
  | 'subtitle'
  | 'subtitleText'
  | 'backButton'
  | 'backIcon'
  | 'backText'
  | 'divider'
>

export interface NavbarStyles {
  root?: StyleProp<ViewStyle>
  bar?: StyleProp<ViewStyle>
  left?: StyleProp<ViewStyle>
  right?: StyleProp<ViewStyle>
  title?: StyleProp<ViewStyle>
  titleText?: StyleProp<TextStyle>
  subtitle?: StyleProp<ViewStyle>
  subtitleText?: StyleProp<TextStyle>
  backButton?: StyleProp<ViewStyle>
  backIcon?: StyleProp<ViewStyle>
  backText?: StyleProp<TextStyle>
  divider?: StyleProp<ViewStyle>
}

export interface NavbarProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  title?: ReactNode
  subtitle?: ReactNode
  leftContent?: ReactNode
  rightContent?: ReactNode
  showBack?: boolean
  backIcon?: ReactNode
  backIconColor?: string
  backText?: string
  backAccessibilityLabel?: string
  backDisabled?: boolean
  onBack?: PressableProps['onPress']
  border?: boolean
  safeAreaInsetTop?: boolean
  transparent?: boolean
  align?: NavbarAlign
  className?: string
  classNames?: NavbarClassNames
  style?: StyleProp<ViewStyle>
  styles?: NavbarStyles
}
