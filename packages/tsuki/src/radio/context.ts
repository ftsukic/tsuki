import { createContext } from 'react'
import type { ButtonVariant } from '../button/types'
import type { RadioLabelPosition, RadioShape, RadioValue, RadioVariant } from './types'

export interface RadioGroupContextValue {
  value: RadioValue | undefined
  disabled: boolean
  shape?: RadioShape
  labelPosition?: RadioLabelPosition
  variant?: RadioVariant
  buttonVariant?: ButtonVariant
  select: (value: RadioValue) => boolean
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)
