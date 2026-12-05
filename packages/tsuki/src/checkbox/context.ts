import { createContext } from 'react'
import type { ButtonVariant } from '../button/types'
import type { CheckboxLabelPosition, CheckboxShape, CheckboxValue, CheckboxVariant } from './types'

export interface CheckboxGroupItem {
  value: CheckboxValue
  disabled: boolean
}

export interface CheckboxGroupContextValue {
  values: readonly CheckboxValue[]
  disabled: boolean
  shape?: CheckboxShape
  labelPosition?: CheckboxLabelPosition
  variant?: CheckboxVariant
  buttonVariant?: ButtonVariant
  toggle: (value: CheckboxValue, checked: boolean) => boolean
  registerItem: (item: CheckboxGroupItem) => () => void
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)
