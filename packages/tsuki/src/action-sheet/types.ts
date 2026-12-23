import type { ReactNode, RefObject } from 'react'
import type { ColorValue, StyleProp, TextStyle, View, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export interface ActionSheetConfirmation {
  title: ReactNode
  description?: ReactNode
  confirmText?: ReactNode
  cancelText?: ReactNode
  destructive?: boolean
  onConfirm?: () => void | Promise<void>
}

export interface ActionSheetAction {
  name: ReactNode
  description?: ReactNode
  color?: ColorValue
  disabled?: boolean
  loading?: boolean
  loadingSize?: number
  destructive?: boolean
  confirm?: ActionSheetConfirmation
  onPress?: (action: ActionSheetAction, index: number) => void
}

export type ActionSheetDismissReason = 'cancel' | 'overlay' | 'back' | 'programmatic'

export type ActionSheetResult =
  | { action: ActionSheetAction; index: number }
  | { dismissed: true; reason: ActionSheetDismissReason }

export type ActionSheetClassNames = ClassNames<
  | 'root'
  | 'mask'
  | 'wrapper'
  | 'container'
  | 'body'
  | 'header'
  | 'title'
  | 'description'
  | 'actionList'
  | 'action'
  | 'actionName'
  | 'actionDescription'
  | 'actionDivider'
  | 'customContent'
  | 'cancelGap'
  | 'cancelDivider'
  | 'cancel'
  | 'cancelText'
>

export interface ActionSheetStyles {
  root?: StyleProp<ViewStyle>
  mask?: StyleProp<ViewStyle>
  wrapper?: StyleProp<ViewStyle>
  container?: StyleProp<ViewStyle>
  body?: StyleProp<ViewStyle>
  header?: StyleProp<ViewStyle>
  title?: StyleProp<TextStyle>
  description?: StyleProp<TextStyle>
  actionList?: StyleProp<ViewStyle>
  action?: StyleProp<ViewStyle>
  actionName?: StyleProp<TextStyle>
  actionDescription?: StyleProp<TextStyle>
  actionDivider?: StyleProp<ViewStyle>
  customContent?: StyleProp<ViewStyle>
  cancelGap?: StyleProp<ViewStyle>
  cancelDivider?: StyleProp<ViewStyle>
  cancel?: StyleProp<ViewStyle>
  cancelText?: StyleProp<TextStyle>
  /** Compatibility style slots retained for older beta consumers. */
  item?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  footer?: StyleProp<ViewStyle>
  cancelLabel?: StyleProp<TextStyle>
}

export interface ActionSheetProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  afterOpen?: () => void
  afterClose?: () => void
  closeOnBack?: boolean
  initialFocusRef?: RefObject<View | null>
  returnFocusRef?: RefObject<View | null>
  title?: ReactNode
  description?: ReactNode
  actions?: readonly ActionSheetAction[]
  loadingSize?: number
  cancelText?: ReactNode
  children?: ReactNode
  closeOnSelect?: boolean
  closeOnPressOverlay?: boolean
  safeAreaInsetBottom?: boolean
  safeAreaPlacement?: 'content' | 'wrapper'
  className?: string
  classNames?: ActionSheetClassNames
  style?: StyleProp<ViewStyle>
  styles?: ActionSheetStyles
  testID?: string
}

export type ActionSheetOptions = Omit<
  ActionSheetProps,
  'visible' | 'defaultVisible' | 'onVisibleChange'
>

export interface ActionSheetHandle {
  update(patch: Partial<ActionSheetOptions>): void
  close(): void
  readonly result: Promise<ActionSheetResult>
}

export interface ActionSheetController {
  open(options?: ActionSheetOptions): ActionSheetHandle
  show(options?: ActionSheetOptions): Promise<ActionSheetResult>
  closeAll(): void
}

export type ActionSheetService = ActionSheetController

export interface ActionSheetServiceBridgeProps {
  service: ActionSheetService
}
