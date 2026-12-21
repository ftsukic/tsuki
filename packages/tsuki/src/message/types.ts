import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { LoadingType } from '../loading/types'
import type { ClassNames } from '../types'

export type MessageType = 'info' | 'success' | 'warning' | 'error' | 'loading'
export type MessageIcon = ReactNode
export type MessageClassNames = ClassNames<'root' | 'container' | 'icon' | 'message'>

export interface MessageStyles {
  root?: StyleProp<ViewStyle>
  container?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  message?: StyleProp<TextStyle>
}

export interface MessageProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  afterOpen?: () => void
  afterClose?: () => void
  type?: MessageType
  message?: ReactNode
  icon?: MessageIcon
  loadingSize?: number
  loadingType?: LoadingType
  topOffset?: number
  duration?: number
  allowFontScaling?: boolean
  className?: string
  classNames?: MessageClassNames
  style?: StyleProp<ViewStyle>
  styles?: MessageStyles
}

export type MessageOptions = Omit<MessageProps, 'visible' | 'defaultVisible' | 'onVisibleChange'>

export interface MessageServiceOptions {
  /** Maximum number of active messages kept in the stack. Defaults to 5. */
  maxCount?: number
}

export interface MessageHandle {
  update(patch: Partial<MessageOptions>): void
  close(): void
}

export interface MessageController {
  show(options: MessageOptions): MessageHandle
  info(options: Omit<MessageOptions, 'type'>): MessageHandle
  success(options: Omit<MessageOptions, 'type'>): MessageHandle
  warning(options: Omit<MessageOptions, 'type'>): MessageHandle
  error(options: Omit<MessageOptions, 'type'>): MessageHandle
  loading(options: Omit<MessageOptions, 'type'>): MessageHandle
  clear(): void
}

export interface MessageService extends MessageController {
  readonly maxCount?: number
}

export interface MessageServiceBridgeProps {
  service: MessageService
}
