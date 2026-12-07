import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export interface BreadcrumbItem {
  key?: string | number
  title: ReactNode
  disabled?: boolean
  onPress?: () => void
  accessibilityLabel?: string
}

export type BreadcrumbClassNames = ClassNames<
  | 'root'
  | 'scrollContent'
  | 'item'
  | 'activeItem'
  | 'disabledItem'
  | 'label'
  | 'activeLabel'
  | 'separator'
>

export interface BreadcrumbStyles {
  root?: StyleProp<ViewStyle>
  scrollContent?: StyleProp<ViewStyle>
  item?: StyleProp<ViewStyle>
  activeItem?: StyleProp<ViewStyle>
  disabledItem?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  activeLabel?: StyleProp<TextStyle>
  separator?: StyleProp<TextStyle>
}

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[]
  separator?: ReactNode
  scrollable?: boolean
  maxItemWidth?: number
  onItemPress?: (item: BreadcrumbItem, index: number) => void
  testID?: string
  className?: string
  classNames?: BreadcrumbClassNames
  style?: StyleProp<ViewStyle>
  styles?: BreadcrumbStyles
}
