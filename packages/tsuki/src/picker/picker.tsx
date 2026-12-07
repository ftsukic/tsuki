import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { PickerColumn } from './picker-column'
import type {
  PickerColumn as PickerColumnData,
  PickerOption,
  PickerOptionInput,
  PickerProps,
  PickerRef,
  PickerSelection,
  PickerValue,
} from './types'

function classNameProps(className: string) {
  return { className } as Record<string, string>
}

function normalizeOption(input: PickerOptionInput): PickerOption {
  if (typeof input === 'string' || typeof input === 'number') return { label: input, value: input }
  return input
}

function normalizeColumns(columns: PickerProps['columns']): readonly (readonly PickerOption[])[] {
  if (columns.length === 0) return []
  const entries = columns as readonly unknown[]
  const columnData = Array.isArray(entries[0])
    ? (columns as readonly PickerColumnData[])
    : [columns as PickerColumnData]
  return columnData.map((column) => column.map(normalizeOption))
}

function resolveValues(
  columns: readonly (readonly PickerOption[])[],
  values: readonly PickerValue[] | undefined,
): readonly PickerValue[] {
  return columns.map((options, index) => {
    const requested = values?.[index]
    const selected = options.find(
      (option) => Object.is(option.value, requested) && !option.disabled,
    )
    return (
      selected?.value ??
      options.find((option) => !option.disabled)?.value ??
      options[0]?.value ??
      ''
    )
  })
}

export const Picker = forwardRef<PickerRef, PickerProps>(function Picker(
  {
    columns,
    value,
    defaultValue,
    itemHeight = 44,
    visibleItemCount = 3,
    showToolbar = true,
    title,
    confirmButtonText = '确定',
    cancelButtonText = '取消',
    onChange,
    onConfirm,
    onCancel,
    className,
    classNames,
    style,
    styles,
    scrollViewProps,
    ...viewProps
  },
  ref,
) {
  const normalizedColumns = useMemo(() => normalizeColumns(columns), [columns])
  const itemCount = Math.max(1, Math.trunc(visibleItemCount) | 1)
  const rowHeight = Number.isFinite(itemHeight) && itemHeight > 0 ? itemHeight : 44
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    resolveValues(normalizedColumns, defaultValue),
  )
  const selectedValues = resolveValues(normalizedColumns, value ?? uncontrolledValue)
  const selectedOptions = normalizedColumns
    .map(
      (options, index) =>
        options.find((option) => Object.is(option.value, selectedValues[index])) ?? options[0],
    )
    .filter((option): option is PickerOption => option !== undefined)
  const selectedRef = useRef<PickerSelection>({
    options: selectedOptions,
    values: selectedValues,
  })
  selectedRef.current = { options: selectedOptions, values: selectedValues }

  const emitChange = (columnIndex: number, nextIndex: number) => {
    const option = normalizedColumns[columnIndex]?.[nextIndex]
    if (!option || option.disabled || Object.is(selectedValues[columnIndex], option.value)) return
    const next = [...selectedValues]
    next[columnIndex] = option.value
    if (value === undefined) setUncontrolledValue(next)
    const nextOptions = normalizedColumns
      .map(
        (options, index) =>
          options.find((candidate) => Object.is(candidate.value, next[index])) ?? options[0],
      )
      .filter((candidate): candidate is PickerOption => candidate !== undefined)
    onChange?.(next, nextOptions)
  }

  const publicRef = useMemo<PickerRef>(
    () => ({
      confirm() {
        const selection = selectedRef.current
        onConfirm?.(selection.values, selection.options)
        return selection
      },
      cancel() {
        onCancel?.()
      },
      getSelectedValues() {
        return selectedRef.current.values
      },
      getSelectedOptions() {
        return selectedRef.current.options
      },
    }),
    [onCancel, onConfirm],
  )
  useImperativeHandle(ref, () => publicRef, [publicRef])

  return (
    <View
      {...viewProps}
      {...classNameProps(semanticClassName(classNames, 'root', 'bg-tsuki-surface', className))}
      style={[styles?.root, style]}
      testID={viewProps.testID ?? 'picker'}
    >
      {showToolbar ? (
        <View
          {...classNameProps(
            semanticClassName(
              classNames,
              'toolbar',
              'h-12 flex-row items-center justify-between border-b border-tsuki-border px-4',
            ),
          )}
          style={styles?.toolbar}
          testID="picker-toolbar"
        >
          <Pressable accessibilityRole="button" onPress={onCancel ?? publicRef.cancel} hitSlop={8}>
            {renderTextContent(cancelButtonText, {
              className: semanticClassName(classNames, 'action', 'text-sm text-tsuki-primary'),
              style: styles?.action,
              testID: 'picker-cancel',
            })}
          </Pressable>
          {title == null ? (
            <View />
          ) : (
            renderTextContent(title, {
              className: semanticClassName(
                classNames,
                'title',
                'text-sm font-semibold text-tsuki-foreground',
              ),
              style: styles?.title,
              testID: 'picker-title',
            })
          )}
          <Pressable accessibilityRole="button" onPress={() => publicRef.confirm()} hitSlop={8}>
            {renderTextContent(confirmButtonText, {
              className: semanticClassName(classNames, 'action', 'text-sm text-tsuki-primary'),
              style: styles?.action,
              testID: 'picker-confirm',
            })}
          </Pressable>
        </View>
      ) : null}
      <View
        {...classNameProps(
          semanticClassName(classNames, 'body', 'relative flex-row overflow-hidden'),
        )}
        style={[{ height: rowHeight * itemCount }, styles?.body]}
        testID="picker-body"
      >
        {normalizedColumns.map((options, index) => {
          const selectedIndex = Math.max(
            0,
            options.findIndex((option) => Object.is(option.value, selectedValues[index])),
          )
          return (
            <PickerColumn
              classNames={classNames}
              index={index}
              itemHeight={rowHeight}
              key={index}
              onSelect={(nextIndex) => emitChange(index, nextIndex)}
              options={options}
              scrollViewProps={scrollViewProps}
              selectedIndex={selectedIndex}
              styles={styles}
              visibleItemCount={itemCount}
            />
          )
        })}
        <View
          pointerEvents="none"
          {...classNameProps(
            semanticClassName(
              classNames,
              'indicator',
              'absolute inset-x-0 border-y border-tsuki-border',
            ),
          )}
          style={[{ height: rowHeight, top: rowHeight * ((itemCount - 1) / 2) }, styles?.indicator]}
          testID="picker-indicator"
        />
      </View>
    </View>
  )
})

Picker.displayName = 'Picker'
