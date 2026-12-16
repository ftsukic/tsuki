import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { SwipeThemeTokens } from '../theme/types'

export interface SwipeToOptions {
  immediate?: boolean
  emitChange?: boolean
}

export interface SwipeRef {
  prev: () => void
  next: () => void
  swipeTo: (index: number, options?: SwipeToOptions) => void
}

export type SwipeSlot = 'root' | 'track' | 'item' | 'indicators' | 'indicator' | 'activeIndicator'
export type SwipeClassNames = ClassNames<SwipeSlot>

export interface SwipeStyles {
  root?: StyleProp<ViewStyle>
  track?: StyleProp<ViewStyle>
  item?: StyleProp<ViewStyle>
  indicators?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
  activeIndicator?: StyleProp<ViewStyle>
}

export interface SwipeProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  vertical?: boolean
  width?: number
  height?: number
  initialSwipe?: number
  loop?: boolean
  autoplay?: number
  duration?: number
  touchable?: boolean
  lazyRender?: boolean
  showIndicators?: boolean
  indicatorColor?: ColorValue
  renderIndicator?: (info: { activeIndex: number; total: number }) => ReactNode
  onChange?: (index: number) => void
  className?: string
  classNames?: SwipeClassNames
  style?: StyleProp<ViewStyle>
  styles?: SwipeStyles
}

export interface SwipeItemProps extends ViewProps {
  children?: ReactNode
  className?: string
}
