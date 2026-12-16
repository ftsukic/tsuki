import type { DatePickerMode } from './types'

export type DatePickerField = 'year' | 'month' | 'day' | 'hour' | 'minute'

export interface DatePickerBounds {
  minDate?: Date
  maxDate?: Date
}

export interface DatePickerYearRange {
  minYear: number
  maxYear: number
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
  let min: number
  let max: number
  if (field === 'year') {
    const year = date.getFullYear()
    min = bounds.minDate?.getFullYear() ?? Math.max(1, year - 10)
    max = bounds.maxDate?.getFullYear() ?? Math.min(9999, year + 10)
  } else if (field === 'month') {
    min = bounds.minDate?.getFullYear() === date.getFullYear() ? bounds.minDate.getMonth() + 1 : 1
    max = bounds.maxDate?.getFullYear() === date.getFullYear() ? bounds.maxDate.getMonth() + 1 : 12
  } else if (field === 'day') {
    const year = date.getFullYear()
    const month = date.getMonth()
    min =
      bounds.minDate?.getFullYear() === year && bounds.minDate.getMonth() === month
        ? bounds.minDate.getDate()
        : 1
    max =
      bounds.maxDate?.getFullYear() === year && bounds.maxDate.getMonth() === month
        ? bounds.maxDate.getDate()
        : daysInMonth(year, month + 1)
  } else if (mode === 'time') {
    const minTime = bounds.minDate ? minuteOfDay(bounds.minDate) : undefined
    const maxTime = bounds.maxDate ? minuteOfDay(bounds.maxDate) : undefined
    if (field === 'hour') {
      const minHour = minTime === undefined ? 0 : Math.floor(minTime / 60)
      const maxHour = maxTime === undefined ? 23 : Math.floor(maxTime / 60)
      if (minTime !== undefined && maxTime !== undefined && minTime > maxTime) {
        const values = Array.from({ length: 24 }, (_, value) => value).filter(
          (value) => value >= minHour || value <= maxHour,
        )
        return values.length > 0 ? values : [fieldValue(date, field)]
      }
      min = Math.max(0, minHour)
      max = Math.min(23, maxHour)
    } else {
      min = minTime !== undefined && Math.floor(minTime / 60) === date.getHours() ? minTime % 60 : 0
      max =
        maxTime !== undefined && Math.floor(maxTime / 60) === date.getHours() ? maxTime % 60 : 59
    }
  } else if (field === 'hour') {
    const sameMinDate =
      bounds.minDate &&
      bounds.minDate.getFullYear() === date.getFullYear() &&
      bounds.minDate.getMonth() === date.getMonth() &&
      bounds.minDate.getDate() === date.getDate()
    const sameMaxDate =
      bounds.maxDate &&
      bounds.maxDate.getFullYear() === date.getFullYear() &&
      bounds.maxDate.getMonth() === date.getMonth() &&
      bounds.maxDate.getDate() === date.getDate()
    min = sameMinDate ? (bounds.minDate?.getHours() ?? 0) : 0
    max = sameMaxDate ? (bounds.maxDate?.getHours() ?? 23) : 23
  } else {
    const sameMinHour =
      bounds.minDate &&
      bounds.minDate.getFullYear() === date.getFullYear() &&
      bounds.minDate.getMonth() === date.getMonth() &&
      bounds.minDate.getDate() === date.getDate() &&
      bounds.minDate.getHours() === date.getHours()
    const sameMaxHour =
      bounds.maxDate &&
      bounds.maxDate.getFullYear() === date.getFullYear() &&
      bounds.maxDate.getMonth() === date.getMonth() &&
      bounds.maxDate.getDate() === date.getDate() &&
      bounds.maxDate.getHours() === date.getHours()
    min = sameMinHour ? (bounds.minDate?.getMinutes() ?? 0) : 0
    max = sameMaxHour ? (bounds.maxDate?.getMinutes() ?? 59) : 59
  }

  if (min <= max) {
    const values =
      field === 'minute'
        ? Array.from(
            {
              length: Math.max(
                0,
                Math.floor((max - Math.ceil(min / minuteStep) * minuteStep) / minuteStep) + 1,
              ),
            },
            (_, index) => Math.ceil(min / minuteStep) * minuteStep + index * minuteStep,
          )
        : Array.from({ length: max - min + 1 }, (_, index) => min + index)
    const withinBounds = values.filter((value) => value <= max)
    if (withinBounds.length > 0) return withinBounds
  }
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
  yearRange?: DatePickerYearRange,
) {
  return getDatePickerFields(mode).map((field) => {
    const values =
      field === 'year' && yearRange
        ? Array.from(
            { length: yearRange.maxYear - yearRange.minYear + 1 },
            (_, index) => yearRange.minYear + index,
          )
        : valuesForField(field, date, mode, bounds, minuteStep)
    return values.map((value) => ({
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
    }))
  })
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
