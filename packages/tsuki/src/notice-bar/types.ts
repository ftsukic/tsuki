import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { NoticeBarThemeTokens } from '../theme/types'

export type NoticeBarTone = 'warning' | 'danger' | 'info' | 'success'
export type NoticeBarSlot =
  'root' | 'body' | 'content' | 'text' | 'leftIcon' | 'rightIcon' | 'closeAction'
export type NoticeBarClassNames = ClassNames<NoticeBarSlot>

export interface NoticeBarStyles {
  root?: StyleProp<ViewStyle>
  body?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
  leftIcon?: StyleProp<ViewStyle>
  rightIcon?: StyleProp<ViewStyle>
  closeAction?: StyleProp<ViewStyle>
}

export interface NoticeBarProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  /** Custom notice content. Takes precedence over `text`. */
  children?: ReactNode
  /** Plain or safe-rendered notice text used when `children` is absent. */
  text?: ReactNode
  /** Semantic tone. Defaults to `warning`. */
  tone?: NoticeBarTone
  /** Explicit foreground color override for text and the close icon. */
  color?: ColorValue
  /** Explicit background color override for the root. */
  backgroundColor?: ColorValue
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  /** Show the default close action button. Defaults to `false`. */
  closable?: boolean
  /** Accessibility label for the close action. Defaults to `关闭`. */
  closeAccessibilityLabel?: string
  /** Called after the close action is triggered. */
  onClose?: () => void
  /** Controlled visibility. */
  visible?: boolean
  /** Initial visibility in uncontrolled mode. Defaults to `true`. */
  defaultVisible?: boolean
  /** Called with the next visibility when the close action hides the bar. */
  onVisibleChange?: (visible: boolean) => void
  /** Allow multi-line content. `scrollable={true}` takes precedence. */
  wrapable?: boolean
  /** Force marquee scrolling (`true`), disable it (`false`), or auto-scroll on overflow. */
  scrollable?: boolean
  /** Marquee speed in pixels per second. Defaults to `60`. */
  speed?: number
  /** Marquee start delay in milliseconds. Defaults to `1000`. */
  delay?: number
  /** Called when the clickable bar is pressed. */
  onPress?: () => void
  disabled?: boolean
  className?: string
  classNames?: NoticeBarClassNames
  style?: StyleProp<ViewStyle>
  styles?: NoticeBarStyles
}
