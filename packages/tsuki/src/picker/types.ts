import type { ReactNode } from 'react'
import type { ScrollViewProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type PickerValue = string | number

export interface PickerOption {
  value: PickerValue
  label?: ReactNode
  /** @deprecated Use `label`. */
  text?: ReactNode
  disabled?: boolean
}

export type PickerOptionInput = PickerValue | PickerOption
export type PickerColumn = readonly PickerOptionInput[]
export type PickerColumns = PickerColumn | readonly PickerColumn[]
export type PickerSemanticSlot =
  | 'root'
  | 'toolbar'
  | 'title'
  | 'action'
  | 'body'
  | 'column'
  | 'option'
  | 'optionLabel'
  | 'selectedOption'
  | 'selectedOptionLabel'
  | 'disabledOption'
  | 'indicator'

export type PickerClassNames = ClassNames<PickerSemanticSlot>

export interface PickerStyles {
  root?: StyleProp<ViewStyle>
  toolbar?: StyleProp<ViewStyle>
  title?: StyleProp<TextStyle>
  action?: StyleProp<TextStyle>
  body?: StyleProp<ViewStyle>
  column?: StyleProp<ViewStyle>
  option?: StyleProp<ViewStyle>
  optionLabel?: StyleProp<TextStyle>
  selectedOption?: StyleProp<ViewStyle>
  selectedOptionLabel?: StyleProp<TextStyle>
  disabledOption?: StyleProp<ViewStyle>
  indicator?: StyleProp<ViewStyle>
}

export interface PickerSelection {
  values: readonly PickerValue[]
  options: readonly PickerOption[]
}

export interface PickerRef {
  confirm(): PickerSelection
  cancel(): void
  getSelectedValues(): readonly PickerValue[]
  getSelectedOptions(): readonly PickerOption[]
}

export interface PickerProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  columns: PickerColumns
  value?: readonly PickerValue[]
  defaultValue?: readonly PickerValue[]
  itemHeight?: number
  visibleItemCount?: number
  showToolbar?: boolean
  title?: ReactNode
  confirmButtonText?: ReactNode
  cancelButtonText?: ReactNode
  onChange?: (values: readonly PickerValue[], options: readonly PickerOption[]) => void
  onConfirm?: (values: readonly PickerValue[], options: readonly PickerOption[]) => void
  onCancel?: () => void
  className?: string
  classNames?: PickerClassNames
  style?: StyleProp<ViewStyle>
  styles?: PickerStyles
  scrollViewProps?: Omit<ScrollViewProps, 'children' | 'onMomentumScrollEnd' | 'snapToInterval'>
}
