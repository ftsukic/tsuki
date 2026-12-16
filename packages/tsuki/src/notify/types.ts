import type { ReactNode } from 'react'
import type { ColorValue, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
export type { NotifyThemeTokens } from '../theme/types'

export type NotifyType = 'primary' | 'success' | 'warning' | 'danger'
export type NotifySlot = 'root' | 'content' | 'text'
export type NotifyClassNames = ClassNames<NotifySlot>

export interface NotifyStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  text?: StyleProp<TextStyle>
}

export interface NotifyProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  children?: ReactNode
  message?: ReactNode
  type?: NotifyType
  color?: ColorValue
  backgroundColor?: ColorValue
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  afterOpen?: () => void
  afterClose?: () => void
  duration?: number
  safeAreaInsetTop?: boolean
  swipeToClose?: boolean
  onPress?: () => void
  closeOnPress?: boolean
  className?: string
  classNames?: NotifyClassNames
  style?: StyleProp<ViewStyle>
  styles?: NotifyStyles
}

export type NotifyOptions = Omit<NotifyProps, 'visible' | 'defaultVisible' | 'onVisibleChange'>

export interface NotifyHandle {
  close(): void
  update(patch: Partial<NotifyOptions>): void
}

export interface NotifyController {
  show(options: NotifyOptions): NotifyHandle
  primary(options: Omit<NotifyOptions, 'type'>): NotifyHandle
  success(options: Omit<NotifyOptions, 'type'>): NotifyHandle
  warning(options: Omit<NotifyOptions, 'type'>): NotifyHandle
  danger(options: Omit<NotifyOptions, 'type'>): NotifyHandle
  clear(): void
}

export type NotifyService = NotifyController

export interface NotifyServiceBridgeProps {
  service: NotifyService
}
