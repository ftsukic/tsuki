import { useCallback, useState } from 'react'
import type { CheckboxGroupItem } from './context'
import type { CheckboxValue } from './types'

export function useCheckboxState(checked: boolean | undefined, defaultChecked = false) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked)
  const isControlled = checked !== undefined

  return {
    checked: isControlled ? checked : internalChecked,
    setChecked: useCallback(
      (next: boolean) => {
        if (!isControlled) setInternalChecked(next)
      },
      [isControlled],
    ),
  }
}

export function useCheckboxGroupState(
  value: CheckboxValue[] | undefined,
  defaultValue: CheckboxValue[] | undefined,
) {
  const [internalValue, setInternalValue] = useState<CheckboxValue[]>(
    () => defaultValue?.slice() ?? [],
  )
  const isControlled = value !== undefined

  return {
    value: isControlled ? value : internalValue,
    setValue: useCallback(
      (next: CheckboxValue[]) => {
        if (!isControlled) setInternalValue(next)
      },
      [isControlled],
    ),
  }
}

function contains(values: readonly CheckboxValue[], value: CheckboxValue): boolean {
  return values.some((current) => Object.is(current, value))
}

function uniqueValues(values: readonly CheckboxValue[]): CheckboxValue[] {
  return values.reduce<CheckboxValue[]>((unique, value) => {
    if (!contains(unique, value)) unique.push(value)
    return unique
  }, [])
}

export function computeToggleAllValue(
  currentValue: readonly CheckboxValue[],
  items: readonly CheckboxGroupItem[],
  options: { checked?: boolean; skipDisabled?: boolean } = {},
): CheckboxValue[] {
  const current = uniqueValues(currentValue)
  const itemsByValue: Array<{ value: CheckboxValue; disabled: boolean }> = []

  for (const item of items) {
    const existing = itemsByValue.find((candidate) => Object.is(candidate.value, item.value))
    if (existing) existing.disabled = existing.disabled && item.disabled
    else itemsByValue.push({ ...item })
  }

  const targets = itemsByValue.filter((item) => !options.skipDisabled || !item.disabled)
  const checked = options.checked ?? !targets.every((item) => contains(current, item.value))

  if (checked) {
    for (const item of targets) {
      if (!contains(current, item.value)) current.push(item.value)
    }
    return current
  }

  return current.filter((value) => !targets.some((item) => Object.is(item.value, value)))
}
