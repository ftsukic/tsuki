import type { ReactNode } from 'react'
import type { GestureResponderEvent, StyleProp, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { FloatingPanelThemeTokens } from '../theme/types'

export interface FloatingPanelRef {
  /** Sets the panel height, optionally jumping immediately without animation. */
  setHeight: (height: number, options?: { immediate?: boolean }) => void
}

export type FloatingPanelPlacement = 'bottom' | 'top'
export type FloatingPanelSlot = 'container' | 'root' | 'header' | 'bar' | 'content'
export type FloatingPanelClassNames = ClassNames<FloatingPanelSlot>

export interface FloatingPanelStyles {
  container?: StyleProp<ViewStyle>
  root?: StyleProp<ViewStyle>
  header?: StyleProp<ViewStyle>
  bar?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
}

export interface FloatingPanelProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  /** Replaces the default drag bar inside the header. */
  header?: ReactNode
  /** Controlled panel height. */
  height?: number
  /** Initial height in uncontrolled mode. Defaults to the first anchor. */
  defaultHeight?: number
  /** Omit to stay always visible; `false` renders nothing. */
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  onRequestClose?: () => void
  /** Show a mask behind the panel. */
  overlay?: boolean
  /** Close request when the mask is pressed. */
  closeOnPressOverlay?: boolean
  onPressOverlay?: (event: GestureResponderEvent) => void
  /** Height anchors; invalid entries are ignored and duplicates removed. */
  anchors?: readonly number[]
  /** Anchor edge. Defaults to `'bottom'`. */
  placement?: FloatingPanelPlacement
  /** Distance from the bottom edge for bottom placement. Defaults to `0`. */
  bottomOffset?: number
  /** Pad content by the bottom safe-area inset. Defaults to `true`. */
  safeAreaInsetBottom?: boolean
  /** Pad content by the top safe-area inset for top placement. Defaults to `false`. */
  safeAreaInsetTop?: boolean
  /** Enable header drag gestures. Defaults to `true`. */
  draggable?: boolean
  /** Snap to the velocity-projected nearest anchor. Defaults to `true`. */
  magnetic?: boolean
  /** Allow dragging from the content area. Defaults to `false`. */
  contentDraggable?: boolean
  onHeightChange?: (height: number) => void
  onHeightChangeEnd?: (height: number) => void
  className?: string
  classNames?: FloatingPanelClassNames
  style?: StyleProp<ViewStyle>
  styles?: FloatingPanelStyles
}
