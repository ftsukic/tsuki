import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
import type {
  FloatingCollisionPadding,
  FloatingPlacementOption,
  FloatingScrollBehavior,
} from '../floating/types'

export type DropdownTrigger = 'press' | 'manual'
export type DropdownPlacement = FloatingPlacementOption
export type DropdownCollisionPadding = FloatingCollisionPadding
export type DropdownScrollBehavior = FloatingScrollBehavior
export type DropdownClassNames = ClassNames<
  | 'root'
  | 'content'
  | 'list'
  | 'item'
  | 'label'
  | 'description'
  | 'icon'
  | 'extra'
  | 'empty'
  | 'divider'
>

export interface DropdownStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
  list?: StyleProp<ViewStyle>
  item?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  description?: StyleProp<TextStyle>
  icon?: StyleProp<ViewStyle>
  extra?: StyleProp<ViewStyle>
  empty?: StyleProp<TextStyle>
  divider?: StyleProp<ViewStyle>
}

export interface DropdownOption {
  value: string | number
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  extra?: ReactNode
  disabled?: boolean
  danger?: boolean
  selected?: boolean
  onPress?: () => void
}

export interface DropdownProps {
  children?: ReactNode
  content?: ReactNode
  options?: readonly DropdownOption[]
  selectedValue?: string | number
  onSelect?: (option: DropdownOption, index: number) => void
  renderOption?: (option: DropdownOption, index: number) => ReactNode
  showDivider?: boolean
  empty?: ReactNode
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  trigger?: DropdownTrigger
  disabled?: boolean
  asChild?: boolean
  placement?: DropdownPlacement
  offset?: number
  collisionPadding?: DropdownCollisionPadding
  avoidCollisions?: boolean
  scrollBehavior?: DropdownScrollBehavior
  repositionKey?: string | number
  matchTriggerWidth?: boolean
  maxHeight?: number
  closeOnSelect?: boolean
  closeOnPressOutside?: boolean
  closeOnBack?: boolean
  afterOpen?: () => void
  afterClose?: () => void
  className?: string
  classNames?: DropdownClassNames
  style?: StyleProp<ViewStyle>
  styles?: DropdownStyles
  testID?: string
}
