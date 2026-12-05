import { CheckboxRoot } from './checkbox'
import { CheckboxGroup } from './checkbox-group'

export const Checkbox = Object.assign(CheckboxRoot, { Group: CheckboxGroup })
export { CheckboxGroup }
export type {
  CheckboxButtonLayout,
  CheckboxClassNames,
  CheckboxDirection,
  CheckboxGroupClassNames,
  CheckboxGroupProps,
  CheckboxGroupRef,
  CheckboxGroupStyles,
  CheckboxGroupToggleAllOptions,
  CheckboxLabelPosition,
  CheckboxOption,
  CheckboxProps,
  CheckboxShape,
  CheckboxStyles,
  CheckboxValue,
  CheckboxVariant,
} from './types'
