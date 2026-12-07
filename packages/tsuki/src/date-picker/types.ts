import type { PickerClassNames, PickerProps, PickerRef, PickerStyles } from '../picker'

export type DatePickerMode = 'date' | 'time' | 'datetime'
export type DatePickerRef = PickerRef

export interface DatePickerProps extends Omit<
  PickerProps,
  'columns' | 'value' | 'defaultValue' | 'onChange' | 'onConfirm' | 'onCancel'
> {
  mode?: DatePickerMode
  value?: Date
  defaultValue?: Date
  minDate?: Date
  maxDate?: Date
  minuteStep?: number
  onChange?: (value: Date) => void
  onConfirm?: (value: Date) => void
  onCancel?: () => void
  classNames?: PickerClassNames
  styles?: PickerStyles
}

export type DatePickerValue = Date
