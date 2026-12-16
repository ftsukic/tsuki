import type { ReactNode } from 'react'
import type {
  ImageResizeMode,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import type { ClassNames } from '../types/style'
export type { WatermarkThemeTokens } from '../theme/types'

export type WatermarkSlot = 'root' | 'overlay' | 'mark' | 'text' | 'image'
export type WatermarkClassNames = ClassNames<WatermarkSlot>

export interface WatermarkStyles {
  root?: StyleProp<ViewStyle>
  overlay?: StyleProp<ViewStyle>
  mark?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
  image?: StyleProp<ImageStyle>
}

export interface WatermarkProps extends Omit<ViewProps, 'children' | 'style'> {
  content?: string | readonly string[]
  image?: ImageSourcePropType
  imageResizeMode?: ImageResizeMode
  width?: number
  height?: number
  gapX?: number
  gapY?: number
  offsetX?: number
  offsetY?: number
  rotate?: number
  opacity?: number
  zIndex?: number
  /** 奇数行交错半周期排布，默认 true */
  staggered?: boolean
  children?: ReactNode
  className?: string
  classNames?: WatermarkClassNames
  style?: StyleProp<ViewStyle>
  styles?: WatermarkStyles
}
