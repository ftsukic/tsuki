import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { LoadingType } from '../loading/types'
import type { ClassNames } from '../types'

export type ToastType = 'text' | 'loading' | 'success' | 'fail'
export type ToastPosition = 'top' | 'middle' | 'bottom'
export type ToastIcon = ReactNode

export type ToastClassNames = ClassNames<'root' | 'mask' | 'container' | 'icon' | 'message'>

export interface ToastStyles {
  root?: StyleProp<ViewStyle>
  mask?: StyleProp<ViewStyle>
  container?: StyleProp<ViewStyle>
  icon?: StyleProp<ViewStyle>
  message?: StyleProp<TextStyle>
}

export interface ToastProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  afterOpen?: () => void
  afterClose?: () => void
  type?: ToastType
  position?: ToastPosition
  message?: ReactNode
  icon?: ToastIcon
  iconSize?: number
  loadingType?: LoadingType
  duration?: number
  overlay?: boolean
  forbidClick?: boolean
  closeOnPress?: boolean
  closeOnPressOverlay?: boolean
  closeOnBack?: boolean
  className?: string
  classNames?: ToastClassNames
  style?: StyleProp<ViewStyle>
  styles?: ToastStyles
}

export type ToastOptions = Omit<ToastProps, 'visible' | 'defaultVisible' | 'onVisibleChange'>

export interface ToastHandle {
  update(patch: Partial<ToastOptions>): void
  close(): void
}

export interface ToastController {
  show(options: ToastOptions): ToastHandle
  loading(options: Omit<ToastOptions, 'type'>): ToastHandle
  success(options: Omit<ToastOptions, 'type'>): ToastHandle
  fail(options: Omit<ToastOptions, 'type'>): ToastHandle
  clear(): void
}

export type ToastService = ToastController

export interface ToastServiceBridgeProps {
  service: ToastService
}
