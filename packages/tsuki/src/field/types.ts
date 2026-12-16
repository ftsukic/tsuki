import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'
import type { InputProps } from '../input'
export type { FieldThemeTokens } from '../theme/types'

export type FieldStatus = 'default' | 'error' | 'warning'
export type FieldLayout = 'horizontal' | 'vertical'
export type FieldLabelAlign = 'left' | 'center' | 'right'
export type FieldControlAlign = 'left' | 'right'
export type FieldLabelWidth = number | 'auto'
export type FieldSlot =
  | 'root'
  | 'row'
  | 'label'
  | 'labelContainer'
  | 'control'
  | 'prefix'
  | 'suffix'
  | 'extra'
  | 'arrow'
  | 'feedback'
  | 'error'
  | 'help'
  | 'divider'

export type FieldClassNames = ClassNames<FieldSlot>

export interface FieldStyles {
  root?: StyleProp<ViewStyle>
  row?: StyleProp<ViewStyle>
  label?: StyleProp<TextStyle>
  labelContainer?: StyleProp<ViewStyle>
  control?: StyleProp<ViewStyle>
  prefix?: StyleProp<ViewStyle>
  suffix?: StyleProp<ViewStyle>
  extra?: StyleProp<ViewStyle>
  arrow?: StyleProp<ViewStyle>
  feedback?: StyleProp<ViewStyle>
  error?: StyleProp<TextStyle>
  help?: StyleProp<TextStyle>
  divider?: StyleProp<ViewStyle>
}

export interface FieldProps extends Omit<
  ViewProps,
  'children' | 'style' | 'className' | 'onChange'
> {
  /** Custom control content. Omit to render the built-in Tsuki Input. */
  children?: ReactNode
  label?: ReactNode
  /** Show a danger-colored asterisk after the label. */
  required?: boolean
  /**
   * Horizontal label width. Defaults to `theme.components.Field.labelWidth`.
   * Pass `'auto'` to size the label column to its content; non-positive or NaN numbers fall back
   * to the theme token value.
   */
  labelWidth?: FieldLabelWidth
  /** Label text alignment. Defaults to `'left'`. */
  labelAlign?: FieldLabelAlign
  /** Horizontal label/control row or stacked vertical layout. Defaults to `'horizontal'`. */
  layout?: FieldLayout
  /** Control alignment within the input column. Defaults to `'left'`. */
  controlAlign?: FieldControlAlign
  /** Validation status. A non-empty `error` forces `'error'`. */
  status?: FieldStatus
  /** Error feedback rendered below the control with alert semantics. */
  error?: ReactNode
  /** Helper feedback rendered below the control. */
  help?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  /** Trailing extension area, e.g. a code button or disclosure icon. */
  extra?: ReactNode
  /** Render a standard Cell-style right arrow after the extra slot. Defaults to `false`. */
  showArrow?: boolean
  /** Draw an inset bottom hairline divider. Defaults to `true`. */
  bordered?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Makes the whole row pressable with button semantics. */
  onPress?: () => void
  value?: InputProps['value']
  defaultValue?: InputProps['defaultValue']
  onChangeText?: InputProps['onChangeText']
  placeholder?: InputProps['placeholder']
  /**
   * Maps to the built-in Input clear action. Defaults to `true` for single-line inputs and
   * `false` for multiline inputs; pass `true` or `false` to override.
   */
  clearable?: boolean
  secureTextEntry?: InputProps['secureTextEntry']
  multiline?: InputProps['multiline']
  maxLength?: InputProps['maxLength']
  showCount?: InputProps['showCount']
  keyboardType?: InputProps['keyboardType']
  returnKeyType?: InputProps['returnKeyType']
  /** Additional props forwarded to the built-in Input. */
  inputProps?: Omit<InputProps, 'disabled' | 'readOnly'>
  className?: string
  classNames?: FieldClassNames
  style?: StyleProp<ViewStyle>
  styles?: FieldStyles
}
