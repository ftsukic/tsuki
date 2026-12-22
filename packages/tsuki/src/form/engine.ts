import type { ReactNode } from 'react'
import type {
  FieldControlAlign,
  FieldLabelAlign,
  FieldLabelWidth,
  FieldLayout,
} from '../field/types'
import type { CellGroupProps, CellProps } from '../cell/types'
import type { InputProps } from '../input/types'

export type FormValues = Record<string, unknown>

export interface FormFieldContext {
  fields: FormSchema
  field: FormFieldSchema
  key: string
  values: FormValues
}

export type FormValidatorResult = boolean | string | void
export type FormValidator = (
  value: unknown,
  ctx: FormFieldContext,
) => FormValidatorResult | Promise<FormValidatorResult>

export interface FormRule {
  required?: boolean
  message?: string
  pattern?: RegExp
  validator?: FormValidator
}

export interface FormFieldSchema {
  value?: unknown
  label?: ReactNode
  title?: ReactNode
  required?: boolean
  description?: ReactNode
  layout?: FieldLayout
  labelWidth?: FieldLabelWidth
  labelAlign?: FieldLabelAlign
  controlAlign?: FieldControlAlign
  help?: ReactNode
  helperText?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  extra?: ReactNode
  showArrow?: boolean
  bordered?: boolean
  readOnly?: boolean
  placeholder?: InputProps['placeholder']
  maxLength?: InputProps['maxLength']
  clearable?: boolean
  secureTextEntry?: InputProps['secureTextEntry']
  keyboardType?: InputProps['keyboardType']
  autoCapitalize?: InputProps['autoCapitalize']
  autoCorrect?: InputProps['autoCorrect']
  autoComplete?: InputProps['autoComplete']
  textContentType?: InputProps['textContentType']
  returnKeyType?: InputProps['returnKeyType']
  editable?: InputProps['editable']
  multiline?: InputProps['multiline']
  numberOfLines?: InputProps['numberOfLines']
  onFocus?: InputProps['onFocus']
  onBlur?: InputProps['onBlur']
  onSubmitEditing?: InputProps['onSubmitEditing']
  onChangeText?: InputProps['onChangeText']
  renderExtra?: ReactNode | ((ctx: unknown) => ReactNode)
  renderPrefix?: ReactNode | ((ctx: unknown) => ReactNode)
  renderSuffix?: ReactNode | ((ctx: unknown) => ReactNode)
  displayValue?: ReactNode
  options?: unknown[]
  href?: string
  inputProps?: Partial<InputProps> & { clearable?: boolean }
  cellProps?: Partial<CellProps>
  groupProps?: Omit<CellGroupProps, 'children'>
  fn?: (ctx: unknown) => unknown
  onPress?: (ctx: unknown) => unknown
  rules?: FormRule[]
  hidden?: boolean | ((ctx: FormFieldContext) => boolean)
  disabled?: boolean | ((ctx: FormFieldContext) => boolean)
  get?: (value: unknown, ctx: FormFieldContext) => unknown
  set?: (source: FormValues, ctx: FormFieldContext) => unknown
  includeSelf?: boolean
  [key: string]: unknown
}

export type FormSchema = Record<string, FormFieldSchema>
export interface FormValidationOptions {
  collectAll?: boolean
}
export type FormErrors = Record<string, string>

export class FormValidationError extends Error {
  readonly field?: string
  readonly errors: FormErrors

  constructor(message: string, field?: string, errors: FormErrors = {}) {
    super(message)
    this.name = 'FormValidationError'
    this.field = field
    this.errors = errors
  }
}

export class FormCancelError extends Error {
  constructor(message = 'Form submission cancelled') {
    super(message)
    this.name = 'FormCancelError'
  }
}

export function isFormValidationError(error: unknown): error is FormValidationError {
  return (
    error instanceof FormValidationError ||
    (error instanceof Error && error.name === 'FormValidationError')
  )
}

export function isFormCancelError(error: unknown): boolean {
  return (
    error instanceof FormCancelError ||
    (error instanceof Error && (error.name === 'FormCancelError' || error.name === 'AbortError'))
  )
}

export function formatFormError(error: unknown): string {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  return String(error ?? '表单提交失败')
}

function contextFor(fields: FormSchema, key: string): FormFieldContext {
  const field = fields[key]!
  const values = Object.fromEntries(
    Object.entries(fields).map(([name, item]) => [name, item.value]),
  )
  return { fields, field, key, values }
}

export function isFieldHidden(field: FormFieldSchema, ctx: FormFieldContext): boolean {
  return typeof field.hidden === 'function' ? field.hidden(ctx) : Boolean(field.hidden)
}

function checkRule(
  value: unknown,
  rule: FormRule,
  ctx: FormFieldContext,
  asyncAllowed: boolean,
): FormValidatorResult | Promise<FormValidatorResult> {
  if (
    rule.required &&
    (value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0))
  ) {
    return rule.message ?? '此项为必填项'
  }
  if (rule.pattern && value !== undefined && value !== null && value !== '') {
    const matches = rule.pattern.test(String(value))
    rule.pattern.lastIndex = 0
    if (!matches) return rule.message ?? '格式不正确'
  }
  if (rule.validator) {
    const result = rule.validator(value, ctx)
    if (result instanceof Promise) {
      if (!asyncAllowed) {
        void result.catch(() => undefined)
        return undefined
      }
      return result
    }
    return result
  }
  return undefined
}

function addExtracted(
  target: FormValues,
  key: string,
  value: unknown,
  field: FormFieldSchema,
): void {
  if (value && typeof value === 'object' && !Array.isArray(value) && field.includeSelf !== true) {
    Object.assign(target, value)
  } else target[key] = value
}

export function extractSchema(
  fields: FormSchema,
  options: { excludeHidden?: boolean } = {},
): FormValues {
  const result: FormValues = {}
  for (const [key, field] of Object.entries(fields)) {
    const ctx = contextFor(fields, key)
    if ((options.excludeHidden ?? true) && isFieldHidden(field, ctx)) continue
    const value = field.get ? field.get(field.value, ctx) : field.value
    addExtracted(result, key, value, field)
  }
  return result
}

function validateSyncField(fields: FormSchema, key: string): string | undefined {
  const field = fields[key]
  if (!field) return undefined
  const ctx = contextFor(fields, key)
  if (isFieldHidden(field, ctx)) return undefined
  for (const rule of field.rules ?? []) {
    const result = checkRule(field.value, rule, ctx, false)
    if (typeof result === 'string') return result
    if (result === false) return rule.message ?? '校验失败'
  }
  return undefined
}

function validationError(errors: FormErrors): FormValidationError {
  const field = Object.keys(errors)[0]
  return new FormValidationError(field ? errors[field]! : '校验失败', field, errors)
}

export function validateSchema(
  fields: FormSchema,
  options: FormValidationOptions = {},
): FormValues {
  const errors: FormErrors = {}
  for (const key of Object.keys(fields)) {
    const message = validateSyncField(fields, key)
    if (message) {
      errors[key] = message
      if (!options.collectAll) throw validationError(errors)
    }
  }
  if (Object.keys(errors).length) throw validationError(errors)
  return extractSchema(fields)
}

export async function validateSchemaAsync(
  fields: FormSchema,
  options: FormValidationOptions = {},
): Promise<FormValues> {
  const errors: FormErrors = {}
  for (const [key, field] of Object.entries(fields)) {
    const ctx = contextFor(fields, key)
    if (isFieldHidden(field, ctx)) continue
    for (const rule of field.rules ?? []) {
      try {
        const result = await checkRule(field.value, rule, ctx, true)
        const message =
          typeof result === 'string'
            ? result
            : result === false
              ? (rule.message ?? '校验失败')
              : undefined
        if (message) {
          errors[key] = message
          if (!options.collectAll) throw validationError(errors)
          break
        }
      } catch (error) {
        if (isFormValidationError(error)) throw error
        errors[key] = formatFormError(error) || rule.message || '校验失败'
        if (!options.collectAll) throw validationError(errors)
        break
      }
    }
  }
  if (Object.keys(errors).length) throw validationError(errors)
  return extractSchema(fields)
}

export function validateSchemaField(
  fields: FormSchema,
  key: string,
  options?: FormValidationOptions,
): FormValues
export function validateSchemaField(
  fields: FormSchema,
  key: string,
  options: FormValidationOptions & { async: true },
): Promise<FormValues>
export function validateSchemaField(
  fields: FormSchema,
  key: string,
  options: FormValidationOptions & { async?: boolean } = {},
): FormValues | Promise<FormValues> {
  if (options.async)
    return validateSchemaAsync({ [key]: fields[key]! }, options).then(() => extractSchema(fields))
  const message = validateSyncField(fields, key)
  if (message) throw validationError({ [key]: message })
  return extractSchema(fields)
}

export function assignmentSchema(source: FormValues, fields: FormSchema): FormSchema {
  for (const [key, field] of Object.entries(fields)) {
    const ctx = contextFor(fields, key)
    if (field.set) {
      const next = field.set(source, ctx)
      if (next !== undefined) field.value = next
      else if (Object.hasOwn(source, key) && field.value === undefined) field.value = source[key]
    } else if (Object.hasOwn(source, key)) field.value = source[key]
  }
  return fields
}
