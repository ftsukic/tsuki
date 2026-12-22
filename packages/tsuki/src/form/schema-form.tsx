import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Calendar } from '../calendar'
import { Cell, CellGroup } from '../cell'
import type { CellGroupProps, CellProps } from '../cell'
import { TSUKI_CELL_MARKER } from '../cell/cell'
import { CheckboxGroup } from '../checkbox'
import { DatePicker } from '../date-picker'
import { Input } from '../input'
import type { InputProps } from '../input'
import { Picker } from '../picker'
import { Popup } from '../popup'
import { RadioGroup } from '../radio'
import { Segmented } from '../segmented'
import { Switch } from '../switch'
import { useFormConfig } from './context'
import type { SchemaComponents } from './context'
import type { FormFieldSchema } from './engine'
import type { SchemaFormInstance } from './use-schema-form'
import { useFormFieldVersion, useFormLayoutVersion } from './use-schema-form'

export interface SchemaFieldComponentProps<
  V = unknown,
  F extends FormFieldSchema = FormFieldSchema,
> {
  name: string
  value: V
  onChange: (value: V) => void
  field: F
  error?: string
  disabled: boolean
  required: boolean
  form: SchemaFormInstance
}

export interface SchemaFormProps {
  form: SchemaFormInstance
  components?: SchemaComponents
  children?: ReactNode
  className?: string
  style?: object
  cellGroupProps?: Omit<CellGroupProps, 'children'>
  cellProps?: Partial<CellProps>
  showRequiredMark?: boolean
  onSubmit?: (values: Record<string, unknown>) => unknown
  submitText?: ReactNode
}

function isRequired(field: FormFieldSchema): boolean {
  return field.required === undefined
    ? Boolean(field.rules?.some((rule) => rule.required))
    : Boolean(field.required)
}

const SchemaRequiredMarkContext = createContext(true)

export const SchemaFieldItem = Object.assign(
  memo(function SchemaFieldItem({
    name,
    field,
    form,
    components,
    cellProps,
  }: {
    name: string
    field: FormFieldSchema
    form: SchemaFormInstance
    components?: SchemaComponents
    cellProps?: Partial<CellProps>
  }) {
    const fieldVersion = useFormFieldVersion(form, name)
    const config = useFormConfig()
    const showRequiredMark = useContext(SchemaRequiredMarkContext)
    const [opened, setOpened] = useState(false)
    // fieldVersion is a cache-busting key: form.getValue is not reactive on its own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const value = useMemo(() => form.getValue(name), [fieldVersion, form, name])
    const error = form.errors[name]
    const disabled = form.isDisabled(name)
    const required = isRequired(field)
    const requiredMark = field.required === true || (showRequiredMark && required)
    const onChange = useCallback(
      (next: unknown) => {
        form.setValue(name, next)
        form.clearErrors(name)
      },
      [form, name],
    )
    const props: SchemaFieldComponentProps = {
      name,
      value,
      onChange,
      field,
      error,
      disabled,
      required: requiredMark,
      form,
    }
    const customName =
      typeof field.is === 'string'
        ? field.is
        : typeof field.type === 'string'
          ? field.type
          : undefined
    const Custom = ((field.component as
      React.ComponentType<SchemaFieldComponentProps> | undefined) ??
      (customName ? (components?.[customName] ?? config.components?.[customName]) : undefined)) as
      React.ComponentType<SchemaFieldComponentProps> | undefined
    const label = (field.label ?? field.title ?? name) as ReactNode
    const displayErrors =
      form.errorDisplay === 'inline' ||
      form.errorDisplay === 'both' ||
      config.errorDisplay === 'inline' ||
      config.errorDisplay === 'both'
    const context = props as SchemaFieldComponentProps
    const slot = (name: string) => {
      const render = field[name]
      return typeof render === 'function'
        ? (render as (ctx: SchemaFieldComponentProps) => ReactNode)(context)
        : (render as ReactNode)
    }
    const fieldCellProps = field.cellProps as Partial<CellProps> | undefined
    const fieldOnPress = (field.fn ?? field.onPress) as
      ((ctx: SchemaFieldComponentProps) => unknown) | undefined
    const commonCell = {
      ...cellProps,
      ...fieldCellProps,
      title: label,
      disabled,
      description: displayErrors
        ? error
        : ((field.description ??
            field.helperText ??
            field.help ??
            fieldCellProps?.description) as ReactNode),
      valueExtra: slot('renderExtra') ?? field.extra ?? fieldCellProps?.valueExtra,
      leading: slot('renderPrefix') ?? field.prefix ?? fieldCellProps?.leading,
      trailing: slot('renderSuffix') ?? field.suffix ?? fieldCellProps?.trailing,
      vertical: field.layout === undefined ? fieldCellProps?.vertical : field.layout === 'vertical',
      valueAlign: field.controlAlign ?? fieldCellProps?.valueAlign,
      titleWidth: field.labelWidth ?? fieldCellProps?.titleWidth,
      border: field.bordered ?? fieldCellProps?.border,
      showArrow: field.showArrow ?? fieldCellProps?.showArrow,
      titleLines: (field.titleLines as number | undefined) ?? fieldCellProps?.titleLines,
      valueLines: (field.valueNumberOfLines as number | undefined) ?? fieldCellProps?.valueLines,
      required: requiredMark,
    }
    const inputProps = (field.inputProps ?? {}) as InputProps & { clearable?: boolean }
    const {
      value: _inputValue,
      defaultValue: _inputDefaultValue,
      onChangeText: nestedOnChangeText,
      onFocus: nestedOnFocus,
      onBlur: nestedOnBlur,
      onSubmitEditing: nestedOnSubmitEditing,
      ...inputRemainder
    } = inputProps
    const inputRef = useCallback(
      (ref: { focus?: () => void } | null) => form.registerRef(name, ref),
      [form, name],
    )
    const callInputHandlers = (event: 'onFocus' | 'onBlur' | 'onSubmitEditing', value: unknown) => {
      const nested = {
        onFocus: nestedOnFocus,
        onBlur: nestedOnBlur,
        onSubmitEditing: nestedOnSubmitEditing,
      }[event]
      const direct = field[event] as ((event: never) => void) | undefined
      ;(nested as ((event: never) => void) | undefined)?.(value as never)
      direct?.(value as never)
    }
    const renderInput = (multiline = false) => (
      <Input
        {...inputRemainder}
        ref={inputRef as never}
        bordered={inputProps.bordered ?? false}
        value={String(value ?? '')}
        maxLength={field.maxLength ?? inputProps.maxLength}
        allowClear={
          field.clearable ??
          inputProps.allowClear ??
          (inputProps as { clearable?: boolean }).clearable
        }
        onChangeText={(next) => {
          onChange(next)
          nestedOnChangeText?.(next)
          field.onChangeText?.(next)
        }}
        multiline={field.multiline ?? (multiline || inputProps.multiline)}
        disabled={disabled}
        readOnly={field.readOnly ?? inputProps.readOnly}
        error={error}
        placeholder={field.placeholder ?? inputProps.placeholder}
        secureTextEntry={field.secureTextEntry ?? inputProps.secureTextEntry}
        keyboardType={field.keyboardType ?? inputProps.keyboardType}
        autoCapitalize={field.autoCapitalize ?? inputProps.autoCapitalize}
        autoCorrect={field.autoCorrect ?? inputProps.autoCorrect}
        autoComplete={field.autoComplete ?? inputProps.autoComplete}
        textContentType={field.textContentType ?? inputProps.textContentType}
        returnKeyType={field.returnKeyType ?? inputProps.returnKeyType}
        editable={field.editable ?? inputProps.editable}
        numberOfLines={field.numberOfLines ?? inputProps.numberOfLines}
        onFocus={(event) => callInputHandlers('onFocus', event)}
        onBlur={(event) => callInputHandlers('onBlur', event)}
        onSubmitEditing={(event) => {
          callInputHandlers('onSubmitEditing', event)
          if ((field.returnKeyType ?? inputProps.returnKeyType) === 'next')
            form.focusNextField(name)
        }}
      />
    )
    const handlePress = () => {
      if (fieldOnPress)
        void Promise.resolve(fieldOnPress(props)).catch((cause) => form.reportError(cause))
      if (typeof field.href === 'string') config.onNavigate?.(field.href, field)
    }
    if (typeof field.render === 'function')
      return <>{(field.render as (ctx: SchemaFieldComponentProps) => ReactNode)(props)}</>
    if (Custom) return <Custom {...props} />
    switch (customName) {
      case 'group':
        return null
      case 'textarea':
        return <Cell {...commonCell} vertical value={renderInput(true)} />
      case 'radio':
        return (
          <Cell
            {...commonCell}
            value={
              <RadioGroup
                options={(field.options ?? []) as never}
                value={value as never}
                onChange={onChange as never}
                disabled={disabled}
              />
            }
          />
        )
      case 'checkbox':
        return (
          <Cell
            {...commonCell}
            value={
              <CheckboxGroup
                options={(field.options ?? []) as never}
                value={value as never}
                onChange={onChange as never}
                disabled={disabled}
              />
            }
          />
        )
      case 'switch':
        return (
          <Cell
            {...commonCell}
            value={
              <Switch value={value as never} onChange={onChange as never} disabled={disabled} />
            }
          />
        )
      case 'segmented':
        return (
          <Cell
            {...commonCell}
            value={
              <Segmented
                options={(field.options ?? []) as never}
                value={value as never}
                onChange={onChange as never}
                disabled={disabled}
              />
            }
          />
        )
      case 'picker': {
        const options = (field.options ?? []) as Array<
          string | number | { value: string | number; label?: ReactNode; text?: ReactNode }
        >
        const option = options.find(
          (item) => typeof item === 'object' && Object.is(item.value, value),
        )
        const selected =
          option && typeof option === 'object' ? (option.label ?? option.text) : value
        const display =
          (field.displayValue as ReactNode | undefined) ??
          (selected === undefined || selected === null || selected === ''
            ? (field.placeholder as ReactNode)
            : (selected as ReactNode))
        return (
          <>
            <Cell
              {...commonCell}
              value={display ?? ''}
              clickable
              disabled={disabled}
              onPress={() => setOpened(true)}
            />
            <Popup visible={opened} position="bottom" round onVisibleChange={setOpened}>
              <Picker
                columns={options as never}
                value={[value as never]}
                onConfirm={(vals) => {
                  onChange(vals[0])
                  setOpened(false)
                }}
                onCancel={() => setOpened(false)}
              />
            </Popup>
          </>
        )
      }
      case 'date-picker':
        return (
          <>
            <Cell
              {...commonCell}
              value={
                value instanceof Date
                  ? value.toLocaleDateString()
                  : ((field.placeholder as ReactNode) ?? '')
              }
              clickable
              disabled={disabled}
              onPress={() => setOpened(true)}
            />
            <Popup visible={opened} position="bottom" round onVisibleChange={setOpened}>
              <DatePicker
                mode={(field.mode as never) ?? 'date'}
                value={value as Date}
                onConfirm={(date) => {
                  onChange(date)
                  setOpened(false)
                }}
                onCancel={() => setOpened(false)}
              />
            </Popup>
          </>
        )
      case 'calendar':
        return (
          <Cell
            {...commonCell}
            value={<Calendar value={value as Date} onChange={onChange as never} />}
          />
        )
      case 'cell': {
        const displayValue =
          (field.displayValue as ReactNode | undefined) ??
          (value === undefined || value === null || value === ''
            ? (field.placeholder as ReactNode)
            : (value as ReactNode))
        return (
          <Cell
            {...commonCell}
            value={displayValue ?? ''}
            clickable={Boolean(
              fieldOnPress || field.href || fieldCellProps?.onPress || cellProps?.onPress,
            )}
            onPress={(event) => {
              handlePress()
              fieldCellProps?.onPress?.(event)
              cellProps?.onPress?.(event)
            }}
            showArrow={field.showArrow ?? fieldCellProps?.showArrow ?? Boolean(field.href)}
          />
        )
      }
      case 'input':
      default:
        if (customName && !['input', undefined].includes(customName)) return null
        return <Cell {...commonCell} value={renderInput()} />
    }
  }),
  { [TSUKI_CELL_MARKER]: true as const },
)

export function SchemaForm({
  form,
  components,
  children,
  className,
  style,
  onSubmit,
  submitText = '提交',
  cellGroupProps,
  cellProps,
  showRequiredMark = true,
}: SchemaFormProps) {
  useFormLayoutVersion(form)
  useSyncExternalStore(form.subscribeSubmitting, form.getSubmittingVersion, () => 0)
  const names = Object.keys(form.fields).filter((key) => !form.isHidden(key))
  const sections: Array<{
    title?: ReactNode
    props?: Omit<CellGroupProps, 'children'>
    names: string[]
  }> = []
  let activeSection: (typeof sections)[number] = { names: [] }
  sections.push(activeSection)
  let hasGroups = false
  for (const name of names) {
    const field = form.fields[name]!
    const type = typeof field.is === 'string' ? field.is : field.type
    if (type === 'group') {
      hasGroups = true
      activeSection = {
        title: (field.label ?? field.title) as ReactNode,
        props: field.groupProps as Omit<CellGroupProps, 'children'> | undefined,
        names: [],
      }
      sections.push(activeSection)
    } else activeSection.names.push(name)
  }
  const submit = onSubmit ? form.handleSubmit(onSubmit) : undefined
  const renderFields = (fieldNames: string[]) =>
    fieldNames.map((name) => (
      <SchemaFieldItem
        key={name}
        name={name}
        field={form.fields[name]!}
        form={form}
        components={components}
        cellProps={cellProps}
      />
    ))
  return (
    <View {...({ className } as Record<string, string | undefined>)} style={style as never}>
      <SchemaRequiredMarkContext.Provider value={showRequiredMark}>
        {hasGroups ? (
          sections
            .filter((section) => section.names.length > 0)
            .map((section, index) => (
              <CellGroup
                key={index}
                {...cellGroupProps}
                {...section.props}
                title={section.title ?? section.props?.title}
              >
                {renderFields(section.names)}
              </CellGroup>
            ))
        ) : (
          <CellGroup {...cellGroupProps}>{renderFields(names)}</CellGroup>
        )}
      </SchemaRequiredMarkContext.Provider>
      {children}
      {onSubmit ? (
        <Pressable
          accessibilityRole="button"
          disabled={form.submitting}
          onPress={() => void submit?.()}
        >
          <Text>{submitText}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}
