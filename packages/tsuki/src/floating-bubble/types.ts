import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextStyle, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export interface FloatingBubbleOffset {
  x: number
  y: number
}

export type FloatingBubbleSide = 'left' | 'right' | 'top' | 'bottom'
export type FloatingBubbleGap =
  number | { top?: number; right?: number; bottom?: number; left?: number }
export type FloatingBubbleAxis = 'xy' | 'x' | 'y' | 'lock'
export type FloatingBubbleMagnetic = 'x' | 'y' | 'none'

export type FloatingBubbleClassNames = ClassNames<'root' | 'content' | 'icon' | 'label'>

export interface FloatingBubbleStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
}

export interface FloatingBubbleRef {
  setOffset(offset: FloatingBubbleOffset, options?: { animated?: boolean }): void
  collapse(): void
  expand(): void
}

export interface FloatingBubbleProps extends Omit<PressableProps, 'children' | 'style'> {
  children?: ReactNode
  icon?: ReactNode
  label?: ReactNode
  size?: number
  className?: string
  classNames?: FloatingBubbleClassNames
  style?: StyleProp<ViewStyle>
  styles?: FloatingBubbleStyles
  offset?: FloatingBubbleOffset
  defaultOffset?: FloatingBubbleOffset
  onOffsetChange?: (offset: FloatingBubbleOffset, meta: { side: FloatingBubbleSide }) => void
  axis?: FloatingBubbleAxis
  magnetic?: FloatingBubbleMagnetic
  draggable?: boolean
  disabled?: boolean
  gap?: FloatingBubbleGap
  containerSize?: { width: number; height: number }
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  collapsedVisibleSize?: number
  renderCollapsed?: (info: { side: FloatingBubbleSide }) => ReactNode
}
