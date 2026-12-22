import React from 'react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { CellGroupProps, CellProps } from '../cell'
import { Cell, CellGroup } from '../cell'
import { useFormConfig } from './context'

export interface SchemaRenderItem<T extends Record<string, unknown> = Record<string, unknown>> {
  key?: keyof T | string
  title?: ReactNode
  label?: ReactNode
  value?: unknown
  get?: (value: unknown, source: T) => unknown
  format?: (value: unknown, source: T) => unknown
  unit?: ReactNode
  placeholder?: ReactNode
  defValue?: ReactNode
  description?: ReactNode
  hidden?: boolean | ((value: unknown, source: T) => boolean)
  disabled?: boolean
  clickable?: boolean
  arrow?: boolean
  isLink?: boolean
  border?: boolean
  group?: boolean
  children?: SchemaRenderMetadata<T>
  icon?: ReactNode
  renderIcon?: (value: unknown, source: T) => ReactNode
  renderValue?: (value: unknown, source: T) => ReactNode
  renderExtra?: (value: unknown, source: T) => ReactNode
  renderPrefix?: (value: unknown, source: T) => ReactNode
  renderSuffix?: (value: unknown, source: T) => ReactNode
  renderTitle?: (value: unknown, source: T) => ReactNode
  titleWidth?: CellProps['titleWidth']
  align?: CellProps['valueAlign']
  valueAlign?: CellProps['valueAlign']
  numberOfLines?: number
  valueNumberOfLines?: number
  ellipsizeMode?: CellProps['valueEllipsizeMode']
  wrap?: boolean
  fn?: (value: unknown, source: T) => unknown
  onPress?: (value: unknown, source: T) => unknown
  href?: string
  cellProps?: Partial<CellProps>
  groupProps?: Omit<CellGroupProps, 'children'>
  [key: string]: unknown
}
export type SchemaRenderFragment<T extends Record<string, unknown> = Record<string, unknown>> = (
  source: T,
) => SchemaRenderMetadata<T>
export type SchemaRenderMetadata<T extends Record<string, unknown> = Record<string, unknown>> =
  readonly (SchemaRenderItem<T> | SchemaRenderFragment<T>)[] | SchemaRenderFragment<T>
export interface SchemaRenderProps<T extends Record<string, unknown> = Record<string, unknown>> {
  source?: T
  fields: SchemaRenderMetadata<T>
  hideWhenEmpty?: boolean
  onNavigate?: (href: string, item: SchemaRenderItem<T>) => void
  groupProps?: Omit<CellGroupProps, 'children'>
  classNames?: CellGroupProps['classNames']
  styles?: CellGroupProps['styles']
  style?: CellGroupProps['style']
  testID?: string
}

function empty(value: unknown) {
  return value === undefined || value === null || value === ''
}

export function SchemaRender<T extends Record<string, unknown>>({
  source = {} as T,
  fields,
  hideWhenEmpty = false,
  onNavigate,
  groupProps,
  classNames,
  styles,
  style,
  testID,
}: SchemaRenderProps<T>) {
  const config = useFormConfig()
  const resolveItems = (items: SchemaRenderMetadata<T>): SchemaRenderItem<T>[] => {
    const resolved = typeof items === 'function' ? items(source) : items
    return (resolved as readonly (SchemaRenderItem<T> | SchemaRenderFragment<T>)[]).flatMap(
      (item) => (typeof item === 'function' ? resolveItems(item(source)) : [item]),
    )
  }
  const renderItems = (items: SchemaRenderItem<T>[], groupsAllowed = true): ReactNode[] => {
    return items.map((item, index) => {
      const raw = item.key === undefined ? item.value : (source[String(item.key)] ?? item.value)
      const sourceValue = item.get ? item.get(raw, source) : raw
      const value = item.format ? item.format(sourceValue, source) : sourceValue
      if (item.hidden === true || (typeof item.hidden === 'function' && item.hidden(value, source)))
        return null
      const isGroup = Boolean(item.children || item.group)
      if (hideWhenEmpty && empty(value) && !isGroup) return null
      if (isGroup) {
        const content = renderItems(resolveItems(item.children ?? []), false)
        if (hideWhenEmpty && !React.Children.toArray(content).some(Boolean)) return null
        if (!groupsAllowed) {
          return (
            <View key={String(item.key ?? index)}>
              {item.title || item.label ? <Cell title={item.title ?? item.label} /> : null}
              {content}
            </View>
          )
        }
        return (
          <CellGroup
            key={String(item.key ?? index)}
            {...groupProps}
            {...item.groupProps}
            title={item.groupProps?.title ?? item.title ?? item.label}
            classNames={item.groupProps?.classNames ?? groupProps?.classNames ?? classNames}
            styles={item.groupProps?.styles ?? groupProps?.styles ?? styles}
            style={item.groupProps?.style ?? groupProps?.style ?? style}
          >
            {content}
          </CellGroup>
        )
      }
      const formatted = empty(value) ? (
        value
      ) : item.unit ? (
        <>
          {String(value)}
          {item.unit}
        </>
      ) : (
        value
      )
      const displayValue = empty(formatted) ? (item.placeholder ?? item.defValue) : formatted
      const display = item.renderValue ? item.renderValue(displayValue, source) : displayValue
      const title = item.renderTitle
        ? item.renderTitle(sourceValue, source)
        : (item.title ?? item.label)
      const onPress = item.fn ?? item.onPress
      const press = () => {
        if (onPress) Promise.resolve(onPress(sourceValue, source)).catch(() => undefined)
        if (item.href) (onNavigate ?? config.onNavigate)?.(item.href, item)
      }
      const handlePress = (event: Parameters<NonNullable<CellProps['onPress']>>[0]) => {
        press()
        item.cellProps?.onPress?.(event)
      }
      const valueLines = item.valueNumberOfLines ?? item.numberOfLines ?? item.cellProps?.valueLines
      return (
        <Cell
          key={String(item.key ?? index)}
          {...item.cellProps}
          title={title}
          titleWidth={item.titleWidth ?? item.cellProps?.titleWidth}
          description={item.description ?? item.cellProps?.description}
          leading={
            item.renderIcon?.(sourceValue, source) ??
            item.icon ??
            item.renderPrefix?.(sourceValue, source) ??
            item.cellProps?.leading
          }
          value={(display as ReactNode | undefined) ?? ''}
          valueExtra={item.renderExtra?.(sourceValue, source) ?? item.cellProps?.valueExtra}
          trailing={item.renderSuffix?.(sourceValue, source) ?? item.cellProps?.trailing}
          valueAlign={item.valueAlign ?? item.align ?? item.cellProps?.valueAlign}
          valueLines={
            item.wrap === false ? (valueLines ?? 1) : item.wrap === true ? undefined : valueLines
          }
          valueEllipsizeMode={item.ellipsizeMode ?? item.cellProps?.valueEllipsizeMode}
          disabled={item.disabled ?? item.cellProps?.disabled}
          border={item.border ?? item.cellProps?.border}
          clickable={
            item.clickable ??
            item.cellProps?.clickable ??
            Boolean(onPress || item.href || item.cellProps?.onPress)
          }
          showArrow={item.arrow ?? item.isLink ?? item.cellProps?.showArrow ?? Boolean(item.href)}
          onPress={handlePress}
        />
      )
    })
  }
  const items = resolveItems(fields)
  const hasGroups = items.some((item) => Boolean(item.children || item.group))
  const content = renderItems(items)
  if (hasGroups)
    return (
      <View
        testID={testID}
        {...({ className: classNames?.root } as Record<string, string | undefined>)}
        style={[styles?.root, style]}
      >
        {content}
      </View>
    )
  return (
    <CellGroup
      {...groupProps}
      testID={testID}
      classNames={classNames ?? groupProps?.classNames}
      styles={styles ?? groupProps?.styles}
      style={style ?? groupProps?.style}
    >
      {content}
    </CellGroup>
  )
}
