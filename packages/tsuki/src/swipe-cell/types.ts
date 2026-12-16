import type { Key, ReactNode } from 'react'
import type {
  ColorValue,
  PressableProps as NativePressableProps,
  StyleProp,
  TextStyle,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native'
import type { ClassNames } from '../types'
export type { SwipeCellThemeTokens } from '../theme/types'

export type SwipeCellSide = 'left' | 'right'
export type SwipeCellOpenStyleType = 'layer' | 'push'

export type SwipeCellActionColor = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export type SwipeCellSlot = 'root' | 'content' | 'actions' | 'action' | 'actionLabel'
export type SwipeCellClassNames = ClassNames<SwipeCellSlot>

export interface SwipeCellStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  actions?: StyleProp<ViewStyle>
  action?: StyleProp<ViewStyle>
  actionLabel?: StyleProp<TextStyle>
}

/** Compatibility alias for the beta.1 semantic styles type. */
export type SwipeCellSemanticStyles = SwipeCellStyles

export interface SwipeCellActionItem {
  key?: Key
  text?: ReactNode
  icon?: ReactNode
  /** Compatibility alias for `text`. */
  label?: ReactNode
  color?: SwipeCellActionColor
  backgroundColor?: ColorValue
  textColor?: ColorValue
  width?: number
  disabled?: boolean
  className?: string
  onPress?: NativePressableProps['onPress']
}

export interface SwipeCellActionProps extends Omit<
  NativePressableProps,
  'children' | 'style' | 'className'
> {
  children?: ReactNode
  icon?: ReactNode
  color?: SwipeCellActionColor
  backgroundColor?: ColorValue
  textColor?: ColorValue
  width?: number
  className?: string
  classNames?: SwipeCellClassNames
  style?: NativePressableProps['style']
  styles?: SwipeCellStyles
}

export interface SwipeCellRef {
  open: (side?: SwipeCellSide) => void
  close: () => void
  /** Native page-coordinate measurement. */
  measure?: View['measure']
}

export interface SwipeCellProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  className?: string
  classNames?: SwipeCellClassNames
  id?: string
  children?: ReactNode
  actions?: SwipeCellActionItem[]
  leftActions?: SwipeCellActionItem[]
  rightActions?: SwipeCellActionItem[]
  leftAction?: ReactNode
  rightAction?: ReactNode
  onLeftActionPress?: NativePressableProps['onPress']
  onRightActionPress?: NativePressableProps['onPress']
  closeOnActionPress?: boolean
  /** Apply resistance beyond the measured action width. Defaults to true. */
  overshoot?: boolean
  openStyleType?: SwipeCellOpenStyleType
  threshold?: number
  dampRate?: number
  /** Content travel at full reveal in points. */
  contentDragLimit?: number
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  styles?: SwipeCellStyles
  onOpenStart?: () => void
  onOpen?: () => void
  onClose?: () => void
}

export interface SwipeCellGroupProps extends Omit<ViewProps, 'children'> {
  children?: ReactNode
  className?: string
}
