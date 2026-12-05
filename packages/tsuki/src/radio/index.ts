import { RadioRoot } from './radio'
import { RadioGroup } from './radio-group'

export const Radio = Object.assign(RadioRoot, { Group: RadioGroup })
export { RadioGroup }
export type {
  RadioButtonLayout,
  RadioClassNames,
  RadioDirection,
  RadioGroupClassNames,
  RadioGroupProps,
  RadioGroupStyles,
  RadioLabelPosition,
  RadioOption,
  RadioProps,
  RadioShape,
  RadioStyles,
  RadioValue,
  RadioVariant,
} from './types'
