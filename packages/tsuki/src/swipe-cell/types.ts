import type { Key, ReactNode } from 'react'
import type {
  ColorValue,
  PressableProps as NativePressableProps,
  StyleProp,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native'

export type SwipeCellSide = 'left' | 'right'

export type SwipeCellActionColor = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export interface SwipeCellActionItem {
  key?: Key
  text?: ReactNode
  /** @deprecated Use `text` instead. */
  label?: ReactNode
  color?: SwipeCellActionColor
  backgroundColor?: ColorValue
  textColor?: ColorValue
  width?: number
  disabled?: boolean
  onPress?: NativePressableProps['onPress']
}

export interface SwipeCellActionProps extends Omit<NativePressableProps, 'children' | 'style'> {
  children?: ReactNode
  color?: SwipeCellActionColor
  backgroundColor?: ColorValue
  textColor?: ColorValue
  width?: number
  style?: NativePressableProps['style']
}

export interface SwipeCellRef {
  open: (side?: SwipeCellSide) => void
  close: () => void
  /** Native page-coordinate measurement. */
  measure?: View['measure']
}

export interface SwipeCellSemanticStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  actions?: StyleProp<ViewStyle>
}

/**
 * @deprecated Use `SwipeCell` only while migrating off the beta.1 surface.
 * This component is a compatibility port and does not receive new styling.
 */
export interface SwipeCellProps extends Omit<ViewProps, 'children' | 'style'> {
  className?: string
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
  /** Apply resistance beyond the measured action width. Defaults to false. */
  overshoot?: boolean
  /** Content travel at full reveal in points. */
  contentDragLimit?: number
  style?: StyleProp<ViewStyle>
  styles?: SwipeCellSemanticStyles
  onOpenStart?: () => void
  onOpen?: () => void
  onClose?: () => void
}

/** @deprecated Use `SwipeCellGroup` only while migrating off the beta.1 surface. */
export interface SwipeCellGroupProps extends Omit<ViewProps, 'children'> {
  children?: ReactNode
  className?: string
}
