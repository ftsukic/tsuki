import type { DatePickerMode } from './types'

export type DatePickerField = 'year' | 'month' | 'day' | 'hour' | 'minute'

export interface DatePickerBounds {
  minDate?: Date
  maxDate?: Date
}

const FIELD_ORDER: Record<DatePickerMode, readonly DatePickerField[]> = {
  date: ['year', 'month', 'day'],
  time: ['hour', 'minute'],
  datetime: ['year', 'month', 'day', 'hour', 'minute'],
}

export function getDatePickerFields(mode: DatePickerMode): readonly DatePickerField[] {
  return FIELD_ORDER[mode]
}

function validDate(value: Date | undefined): value is Date {
  return value instanceof Date && Number.isFinite(value.getTime())
}

export function getDatePickerBounds(minDate?: Date, maxDate?: Date): DatePickerBounds {
  const min = validDate(minDate) ? new Date(minDate) : undefined
  let max = validDate(maxDate) ? new Date(maxDate) : undefined
  if (min && max && max < min) max = new Date(min)
  return { minDate: min, maxDate: max }
}

function daysInMonth(year: number, month: number): number {
  const last = new Date(0)
  last.setFullYear(year, month, 0)
  return last.getDate()
}

function fieldValue(date: Date, field: DatePickerField): number {
  if (field === 'year') return date.getFullYear()
  if (field === 'month') return date.getMonth() + 1
  if (field === 'day') return date.getDate()
  if (field === 'hour') return date.getHours()
  return date.getMinutes()
}

function withField(date: Date, field: DatePickerField, value: number): Date {
  const next = new Date(date)
  if (field === 'year' || field === 'month') {
    const day = next.getDate()
    next.setDate(1)
    if (field === 'year') next.setFullYear(value)
    else next.setMonth(value - 1)
    next.setDate(Math.min(day, daysInMonth(next.getFullYear(), next.getMonth() + 1)))
  } else if (field === 'day') next.setDate(value)
  else if (field === 'hour') next.setHours(value)
  else next.setMinutes(value)
  return next
}

function minuteOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

function isWithinBounds(date: Date, mode: DatePickerMode, bounds: DatePickerBounds): boolean {
  if (mode === 'time') {
    const min = bounds.minDate ? minuteOfDay(bounds.minDate) : undefined
    const max = bounds.maxDate ? minuteOfDay(bounds.maxDate) : undefined
    const value = minuteOfDay(date)
    if (min !== undefined && max !== undefined && min > max) return value >= min || value <= max
    return (min === undefined || value >= min) && (max === undefined || value <= max)
  }
  let timestamp = date.getTime()
  let min = bounds.minDate?.getTime()
  let max = bounds.maxDate?.getTime()
  if (mode === 'date') {
    const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    timestamp = normalized.getTime()
    min = bounds.minDate
      ? new Date(
          bounds.minDate.getFullYear(),
          bounds.minDate.getMonth(),
          bounds.minDate.getDate(),
        ).getTime()
      : undefined
    max = bounds.maxDate
      ? new Date(
          bounds.maxDate.getFullYear(),
          bounds.maxDate.getMonth(),
          bounds.maxDate.getDate(),
        ).getTime()
      : undefined
  }
  return (min === undefined || timestamp >= min) && (max === undefined || timestamp <= max)
}

function valuesForField(
  field: DatePickerField,
  date: Date,
  mode: DatePickerMode,
  bounds: DatePickerBounds,
  minuteStep: number,
): number[] {
  let values: number[]
  if (field === 'year') {
    const year = date.getFullYear()
    const minYear = bounds.minDate?.getFullYear() ?? Math.max(1, year - 100)
    const maxYear = bounds.maxDate?.getFullYear() ?? Math.min(9999, year + 100)
    values = Array.from({ length: maxYear - minYear + 1 }, (_, index) => minYear + index)
  } else if (field === 'month') values = Array.from({ length: 12 }, (_, index) => index + 1)
  else if (field === 'day')
    values = Array.from(
      { length: daysInMonth(date.getFullYear(), date.getMonth() + 1) },
      (_, index) => index + 1,
    )
  else if (field === 'hour') values = Array.from({ length: 24 }, (_, index) => index)
  else
    values = Array.from(
      { length: Math.ceil(60 / minuteStep) },
      (_, index) => index * minuteStep,
    ).filter((minute) => minute < 60)

  const withinBounds = values.filter((value) =>
    isWithinBounds(withField(date, field, value), mode, bounds),
  )
  if (withinBounds.length > 0) return withinBounds
  const current = fieldValue(date, field)
  return isWithinBounds(date, mode, bounds) ? [current] : []
}

function normalizeValue(
  value: Date,
  mode: DatePickerMode,
  bounds: DatePickerBounds,
  minuteStep: number,
): Date {
  const date = validDate(value) ? new Date(value) : new Date()
  if (mode === 'date') date.setHours(0, 0, 0, 0)
  else date.setSeconds(0, 0)
  if (bounds.minDate && !isWithinBounds(date, mode, { minDate: bounds.minDate })) {
    date.setTime(bounds.minDate.getTime())
    if (mode === 'date') date.setHours(0, 0, 0, 0)
  }
  if (bounds.maxDate && !isWithinBounds(date, mode, { maxDate: bounds.maxDate })) {
    date.setTime(bounds.maxDate.getTime())
    if (mode === 'date') date.setHours(0, 0, 0, 0)
  }
  for (const field of getDatePickerFields(mode)) {
    const values = valuesForField(field, date, mode, bounds, minuteStep)
    if (values.length === 0) continue
    const selected = values.reduce((best, candidate) =>
      Math.abs(candidate - fieldValue(date, field)) < Math.abs(best - fieldValue(date, field))
        ? candidate
        : best,
    )
    const next = withField(date, field, selected)
    if (isWithinBounds(next, mode, bounds)) date.setTime(next.getTime())
  }
  return date
}

export function normalizeDatePickerValue(
  value: Date,
  mode: DatePickerMode,
  bounds: DatePickerBounds,
  minuteStep: number,
): Date {
  return normalizeValue(value, mode, bounds, minuteStep)
}

export function createDatePickerColumns(
  date: Date,
  mode: DatePickerMode,
  bounds: DatePickerBounds,
  minuteStep: number,
) {
  return getDatePickerFields(mode).map((field) =>
    valuesForField(field, date, mode, bounds, minuteStep).map((value) => ({
      value,
      label:
        field === 'year'
          ? `${value}年`
          : field === 'month'
            ? `${String(value).padStart(2, '0')}月`
            : field === 'day'
              ? `${String(value).padStart(2, '0')}日`
              : field === 'hour'
                ? `${String(value).padStart(2, '0')}时`
                : `${String(value).padStart(2, '0')}分`,
    })),
  )
}

export function datePickerValuesToDate(
  current: Date,
  values: readonly (string | number)[],
  mode: DatePickerMode,
): Date {
  let next = new Date(current)
  getDatePickerFields(mode).forEach((field, index) => {
    const value = Number(values[index])
    if (Number.isFinite(value)) next = withField(next, field, value)
  })
  if (mode === 'date') next.setHours(0, 0, 0, 0)
  return next
}
