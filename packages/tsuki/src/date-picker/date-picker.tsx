import { forwardRef, useMemo, useState } from 'react'
import { Picker } from '../picker'
import type { PickerValue } from '../picker'
import {
  createDatePickerColumns,
  datePickerValuesToDate,
  getDatePickerBounds,
  normalizeDatePickerValue,
} from './value'
import type { DatePickerMode, DatePickerProps, DatePickerRef } from './types'

const MODE_TITLES: Record<DatePickerMode, string> = {
  date: '选择日期',
  time: '选择时间',
  datetime: '选择日期和时间',
}

export const DatePicker = forwardRef<DatePickerRef, DatePickerProps>(function DatePicker(
  {
    mode = 'date',
    value,
    defaultValue,
    minDate,
    maxDate,
    minuteStep = 1,
    title,
    onChange,
    onConfirm,
    onCancel,
    ...props
  },
  ref,
) {
  const bounds = useMemo(() => getDatePickerBounds(minDate, maxDate), [maxDate, minDate])
  const step =
    Number.isFinite(minuteStep) && minuteStep > 0 ? Math.max(1, Math.trunc(minuteStep)) : 1
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    normalizeDatePickerValue(defaultValue ?? new Date(), mode, bounds, step),
  )
  const selectedDate = normalizeDatePickerValue(value ?? uncontrolledValue, mode, bounds, step)
  const columns = useMemo(
    () => createDatePickerColumns(selectedDate, mode, bounds, step),
    [bounds, mode, selectedDate, step],
  )
  const fieldValues = selectedDate
    ? mode === 'date'
      ? [selectedDate.getFullYear(), selectedDate.getMonth() + 1, selectedDate.getDate()]
      : mode === 'time'
        ? [selectedDate.getHours(), selectedDate.getMinutes()]
        : [
            selectedDate.getFullYear(),
            selectedDate.getMonth() + 1,
            selectedDate.getDate(),
            selectedDate.getHours(),
            selectedDate.getMinutes(),
          ]
    : []

  const resolveValue = (values: readonly PickerValue[]) =>
    normalizeDatePickerValue(datePickerValuesToDate(selectedDate, values, mode), mode, bounds, step)

  const handleChange = (values: readonly PickerValue[]) => {
    const next = resolveValue(values)
    if (value === undefined) setUncontrolledValue(next)
    onChange?.(next)
  }

  return (
    <Picker
      {...props}
      columns={columns}
      onCancel={onCancel}
      onChange={handleChange}
      onConfirm={(values) => onConfirm?.(resolveValue(values))}
      ref={ref}
      title={title ?? MODE_TITLES[mode]}
      value={fieldValues}
    />
  )
})

DatePicker.displayName = 'DatePicker'
