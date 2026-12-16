import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { PickerOption, PickerSelection, PickerValue } from '../picker'
import type { ClassNames } from '../types'
export type { PickerGroupThemeTokens } from '../theme/types'

export type PickerGroupSlot =
  | 'root'
  | 'toolbar'
  | 'title'
  | 'action'
  | 'tabs'
  | 'tab'
  | 'activeTab'
  | 'tabLabel'
  | 'activeTabLabel'
  | 'indicator'
  | 'content'

export type PickerGroupClassNames = ClassNames<PickerGroupSlot>

export interface PickerGroupStyles {
  root?: StyleProp<ViewStyle>
  toolbar?: StyleProp<ViewStyle>
  title?: StyleProp<TextStyle>
  action?: StyleProp<TextStyle>
  tabs?: StyleProp<ViewStyle>
  tab?: StyleProp<ViewStyle>
  activeTab?: StyleProp<ViewStyle>
  tabLabel?: StyleProp<TextStyle>
  activeTabLabel?: StyleProp<TextStyle>
  indicator?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
}

export interface PickerGroupRef {
  /** Advances to the next step when `nextStepText` applies, otherwise confirms all steps. */
  confirm(): void
  /** Calls `onCancel`. */
  cancel(): void
  getSelectedValues(): readonly (readonly PickerValue[])[]
  getSelectedOptions(): readonly (readonly PickerOption[])[]
}

export interface PickerGroupProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  /** Picker or DatePicker elements, positionally aligned with `tabs`. */
  children?: ReactNode
  tabs?: readonly ReactNode[]
  activeTab?: number
  defaultActiveTab?: number
  onChange?: (index: number) => void
  /** Right action label before the final step. Falls back to direct confirm when omitted. */
  nextStepText?: ReactNode
  title?: ReactNode
  cancelButtonText?: ReactNode
  confirmButtonText?: ReactNode
  showToolbar?: boolean
  onConfirm?: (selections: readonly PickerSelection[]) => void
  onCancel?: () => void
  className?: string
  classNames?: PickerGroupClassNames
  style?: StyleProp<ViewStyle>
  styles?: PickerGroupStyles
}
