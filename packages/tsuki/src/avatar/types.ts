import type { ReactNode } from 'react'
import type {
  ColorValue,
  ImageErrorEventData,
  ImageProps,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import type { ClassNames } from '../types'

export type AvatarShape = 'circle' | 'square'
export type AvatarSize = 'ultraSmall' | 'small' | 'medium' | 'large' | 'huge' | number
export type AvatarSource = ImageSourcePropType | string
export interface AvatarImageRenderProps {
  source: ImageSourcePropType
  resizeMode: NonNullable<ImageProps['resizeMode']>
  style: StyleProp<ImageStyle>
  className?: string
  accessibilityLabel?: ImageProps['accessibilityLabel']
  onError: NonNullable<ImageProps['onError']>
}

export type AvatarStyleSlot = 'root' | 'image' | 'content' | 'icon' | 'text' | 'fallback'
export type AvatarGroupStyleSlot = 'root' | 'item' | 'extra' | 'extraAvatar' | 'extraText'

export type AvatarClassNames = ClassNames<
  Extract<AvatarStyleSlot, 'root' | 'image' | 'content' | 'icon' | 'text' | 'fallback'>
>

export interface AvatarStyles {
  root?: StyleProp<ViewStyle>
  image?: StyleProp<ImageStyle>
  content?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
  fallback?: StyleProp<ViewStyle>
}

export interface AvatarProps extends Omit<ViewProps, 'children' | 'style'> {
  children?: ReactNode
  size?: AvatarSize
  shape?: AvatarShape
  src?: AvatarSource
  source?: AvatarSource
  text?: string | number
  icon?: ReactNode
  fallback?: ReactNode
  background?: ColorValue
  color?: ColorValue
  alt?: string
  bordered?: boolean
  className?: string
  classNames?: AvatarClassNames
  style?: StyleProp<ViewStyle>
  styles?: AvatarStyles
  renderImage?: (props: AvatarImageRenderProps) => ReactNode
  onError?: ImageProps['onError']
}

export type AvatarImageErrorEvent = ImageErrorEventData

export type AvatarGroupClassNames = ClassNames<
  Extract<AvatarGroupStyleSlot, 'root' | 'item' | 'extra'>
>

export interface AvatarGroupStyles {
  root?: StyleProp<ViewStyle>
  item?: StyleProp<ViewStyle>
  extra?: StyleProp<ViewStyle>
  extraAvatar?: StyleProp<ViewStyle>
  extraText?: StyleProp<TextStyle>
}

export interface AvatarGroupProps extends Omit<ViewProps, 'children' | 'style'> {
  children?: ReactNode
  maxCount?: number
  size?: AvatarSize
  shape?: AvatarShape
  overlap?: number
  renderExtra?: (overflowCount: number) => ReactNode
  className?: string
  classNames?: AvatarGroupClassNames
  style?: StyleProp<ViewStyle>
  styles?: AvatarGroupStyles
}
