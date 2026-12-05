import type { ReactNode } from 'react'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type TabsValue = string | number
export type TabsType = 'line' | 'card' | 'capsule'
export type TabsBadge = ReactNode

export type TabsSlot = 'root' | 'tabList' | 'tab' | 'label' | 'indicator' | 'panel' | 'badge'
export type TabPaneSlot = Exclude<TabsSlot, 'root' | 'tabList' | 'indicator'>

export type TabsClassNames = ClassNames<TabsSlot>
export type TabPaneClassNames = ClassNames<TabPaneSlot>

export interface TabsStyles {
  root?: StyleProp<ViewStyle>
  tabList?: StyleProp<ViewStyle>
  tab?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  indicator?: StyleProp<ViewStyle>
  panel?: StyleProp<ViewStyle>
  badge?: StyleProp<ViewStyle>
}

export interface TabPaneStyles {
  tab?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  panel?: StyleProp<ViewStyle>
  badge?: StyleProp<ViewStyle>
}

export interface TabsItem {
  value: TabsValue
  label: ReactNode
  children?: ReactNode
  badge?: TabsBadge
  disabled?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityState?: PressableProps['accessibilityState']
  nativeID?: string
  testID?: string
  className?: string
  classNames?: TabPaneClassNames
  style?: StyleProp<ViewStyle>
  styles?: TabPaneStyles
}

export type TabPaneProps = TabsItem

export interface TabsProps extends Omit<ViewProps, 'children' | 'style'> {
  children?: ReactNode
  items?: readonly TabsItem[]
  value?: TabsValue
  defaultValue?: TabsValue
  onChange?: (value: TabsValue) => void
  type?: TabsType
  scrollable?: boolean
  disabled?: boolean
  className?: string
  classNames?: TabsClassNames
  style?: StyleProp<ViewStyle>
  styles?: TabsStyles
}
