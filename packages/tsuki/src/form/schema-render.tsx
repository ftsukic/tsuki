import React from 'react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Cell, CellGroup } from '../cell'
import type { CellGroupProps, CellProps } from '../cell'
import { useFormConfig } from './context'

export interface SchemaRenderItem<T extends Record<string, unknown> = Record<string, unknown>> {
  key?: keyof T | string
  title?: ReactNode
  label?: ReactNode
  value?: unknown
  get?: (value: unknown, source: T) => unknown
  unit?: ReactNode
  defValue?: ReactNode
  hidden?: boolean | ((value: unknown, source: T) => boolean)
  children?: SchemaRenderMetadata<T>
  renderValue?: (value: unknown, source: T) => ReactNode
  renderExtra?: (value: unknown, source: T) => ReactNode
  renderTitle?: (value: unknown, source: T) => ReactNode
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
      const value = item.get ? item.get(raw, source) : raw
      if (item.hidden === true || (typeof item.hidden === 'function' && item.hidden(value, source)))
        return null
      if (hideWhenEmpty && empty(value) && !item.children) return null
      if (item.children) {
        const content = renderItems(resolveItems(item.children), false)
        if (hideWhenEmpty && !React.Children.toArray(content).some(Boolean)) return null
        if (!groupsAllowed) {
          return (
            <View key={String(item.key ?? index)}>
              <Cell title={item.title ?? item.label} />
              {content}
            </View>
          )
        }
        return (
          <CellGroup
            key={String(item.key ?? index)}
            {...item.groupProps}
            title={item.groupProps?.title ?? item.title ?? item.label}
            classNames={item.groupProps?.classNames ?? classNames}
            styles={item.groupProps?.styles ?? styles}
            style={item.groupProps?.style ?? style}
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
      const displayValue = empty(formatted) ? item.defValue : formatted
      const display = item.renderValue ? item.renderValue(displayValue, source) : displayValue
      const title = item.renderTitle ? item.renderTitle(value, source) : (item.title ?? item.label)
      const extra = item.renderExtra?.(value, source)
      const press = () => {
        if (item.onPress) Promise.resolve(item.onPress(value, source)).catch(() => undefined)
        if (item.href) (onNavigate ?? config.onNavigate)?.(item.href, item)
      }
      const handlePress = (event: Parameters<NonNullable<CellProps['onPress']>>[0]) => {
        press()
        item.cellProps?.onPress?.(event)
      }
      return (
        <Cell
          key={String(item.key ?? index)}
          {...item.cellProps}
          title={title}
          value={(display as ReactNode | undefined) ?? ''}
          valueExtra={extra}
          clickable={
            item.cellProps?.clickable ??
            Boolean(item.onPress || item.href || item.cellProps?.onPress)
          }
          showArrow={item.cellProps?.showArrow ?? Boolean(item.href)}
          onPress={handlePress}
        />
      )
    })
  }
  const items = resolveItems(fields)
  const hasGroups = items.some((item) => Boolean(item.children))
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
    <CellGroup testID={testID} classNames={classNames} styles={styles} style={style}>
      {content}
    </CellGroup>
  )
}
