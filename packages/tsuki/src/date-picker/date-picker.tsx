import { forwardRef, useMemo, useRef, useState } from 'react'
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
  const minTimestamp = minDate?.getTime()
  const maxTimestamp = maxDate?.getTime()
  const bounds = useMemo(
    () =>
      getDatePickerBounds(
        minTimestamp === undefined ? undefined : new Date(minTimestamp),
        maxTimestamp === undefined ? undefined : new Date(maxTimestamp),
      ),
    [maxTimestamp, minTimestamp],
  )
  const step =
    Number.isFinite(minuteStep) && minuteStep > 0 ? Math.max(1, Math.trunc(minuteStep)) : 1
  const anchorYearRef = useRef<number | null>(null)
  if (anchorYearRef.current === null) {
    const initialDate = value ?? defaultValue ?? new Date()
    const initialYear = initialDate.getFullYear()
    anchorYearRef.current = Number.isInteger(initialYear) ? initialYear : new Date().getFullYear()
  }
  const controlledTimestamp = value?.getTime()
  const controlledYear = Number.isFinite(controlledTimestamp) ? value?.getFullYear() : undefined
  const yearRange = useMemo(() => {
    if (bounds.minDate && bounds.maxDate) return undefined
    const anchorYear = anchorYearRef.current!
    const minYear =
      bounds.minDate?.getFullYear() ??
      Math.max(1, Math.min(anchorYear - 10, controlledYear ?? anchorYear - 10))
    const maxYear =
      bounds.maxDate?.getFullYear() ??
      Math.min(9999, Math.max(anchorYear + 10, controlledYear ?? anchorYear + 10))
    return {
      minYear: bounds.maxDate ? Math.min(minYear, maxYear) : minYear,
      maxYear: bounds.minDate ? Math.max(maxYear, minYear) : maxYear,
    }
  }, [bounds.maxDate, bounds.minDate, controlledYear])
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    normalizeDatePickerValue(defaultValue ?? new Date(), mode, bounds, step),
  )
  const valueTimestamp = (value ?? uncontrolledValue).getTime()
  const selectedDate = useMemo(
    () => normalizeDatePickerValue(new Date(valueTimestamp), mode, bounds, step),
    [bounds, mode, step, valueTimestamp],
  )
  const selectedTimestamp = selectedDate.getTime()
  const columns = useMemo(
    () => createDatePickerColumns(new Date(selectedTimestamp), mode, bounds, step, yearRange),
    [bounds, mode, selectedTimestamp, step, yearRange],
  )
  const fieldValues = useMemo(() => {
    const date = new Date(selectedTimestamp)
    return mode === 'date'
      ? [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      : mode === 'time'
        ? [date.getHours(), date.getMinutes()]
        : [
            date.getFullYear(),
            date.getMonth() + 1,
            date.getDate(),
            date.getHours(),
            date.getMinutes(),
          ]
  }, [mode, selectedTimestamp])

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
