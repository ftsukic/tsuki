import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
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
    visibleItemCount = 5,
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
  const theme = useTsukiTheme()
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    resolveValues(normalizedColumns, defaultValue),
  )
  const requestedValues = value ?? uncontrolledValue
  const selectedValues = useMemo(
    () => resolveValues(normalizedColumns, requestedValues),
    [normalizedColumns, requestedValues],
  )
  const selectedOptions = useMemo(
    () =>
      normalizedColumns
        .map(
          (options, index) =>
            options.find((option) => Object.is(option.value, selectedValues[index])) ?? options[0],
        )
        .filter((option): option is PickerOption => option !== undefined),
    [normalizedColumns, selectedValues],
  )
  const selectedRef = useRef<PickerSelection>({
    options: selectedOptions,
    values: selectedValues,
  })
  selectedRef.current = { options: selectedOptions, values: selectedValues }
  const changeRef = useRef({ normalizedColumns, onChange, selectedValues, value })
  changeRef.current = { normalizedColumns, onChange, selectedValues, value }

  const emitChange = useCallback((columnIndex: number, nextIndex: number) => {
    const { normalizedColumns, onChange, selectedValues, value } = changeRef.current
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
  }, [])
  const columnCallbacks = useMemo(
    () => normalizedColumns.map((_, index) => (nextIndex: number) => emitChange(index, nextIndex)),
    [normalizedColumns, emitChange],
  )
  const maskHeight = rowHeight * ((itemCount - 1) / 2)
  const maskLayerHeight = maskHeight / 8
  const maskOpacities = Array.from(
    { length: maskHeight > 0 ? 8 : 0 },
    (_, index) => 0.64 - (index / 7) * 0.6,
  )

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
      {...classNameProps(
        semanticClassName(classNames, 'root', 'bg-tsuki-surface-elevated', className),
      )}
      style={[styles?.root, style]}
      testID={viewProps.testID ?? 'picker'}
    >
      {showToolbar ? (
        <View
          {...classNameProps(
            semanticClassName(
              classNames,
              'toolbar',
              'h-11 flex-row items-center justify-between px-4',
            ),
          )}
          style={[
            {
              height: 44,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: theme.semantic.colorBorder,
            },
            styles?.toolbar,
          ]}
          testID="picker-toolbar"
        >
          <Pressable
            accessibilityRole="button"
            onPress={onCancel ?? publicRef.cancel}
            hitSlop={8}
            style={{ zIndex: 1 }}
          >
            {renderTextContent(cancelButtonText, {
              className: semanticClassName(
                classNames,
                'action',
                'text-tsuki-picker-toolbar-font-size text-tsuki-muted',
              ),
              style: styles?.action,
              testID: 'picker-cancel',
            })}
          </Pressable>
          {title == null ? (
            <View pointerEvents="none" />
          ) : (
            <View
              pointerEvents="none"
              style={{ position: 'absolute', left: 64, right: 64, alignItems: 'center' }}
            >
              {renderTextContent(title, {
                className: semanticClassName(
                  classNames,
                  'title',
                  'text-tsuki-picker-toolbar-font-size font-semibold text-tsuki-foreground',
                ),
                style: styles?.title,
                testID: 'picker-title',
              })}
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => publicRef.confirm()}
            hitSlop={8}
            style={{ zIndex: 1 }}
          >
            {renderTextContent(confirmButtonText, {
              className: semanticClassName(
                classNames,
                'action',
                'text-tsuki-picker-toolbar-font-size font-medium text-tsuki-primary',
              ),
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
        style={[
          {
            height: rowHeight * itemCount,
            position: 'relative',
            flexDirection: 'row',
            overflow: 'hidden',
          },
          styles?.body,
        ]}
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
              options={options}
              scrollViewProps={scrollViewProps}
              selectedIndex={selectedIndex}
              onSelect={columnCallbacks[index]}
              styles={styles}
              visibleItemCount={itemCount}
            />
          )
        })}
        {maskOpacities.map((opacity, index) => (
          <View
            key={`picker-mask-top-${index}`}
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: index * maskLayerHeight,
              left: 0,
              right: 0,
              height: maskLayerHeight,
              backgroundColor: theme.semantic.colorSurfaceElevated,
              opacity,
            }}
            testID={`picker-mask-top-${index}`}
          />
        ))}
        {maskOpacities.map((opacity, index) => (
          <View
            key={`picker-mask-bottom-${index}`}
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: index * maskLayerHeight,
              left: 0,
              right: 0,
              height: maskLayerHeight,
              backgroundColor: theme.semantic.colorSurfaceElevated,
              opacity,
            }}
            testID={`picker-mask-bottom-${index}`}
          />
        ))}
        <View
          pointerEvents="none"
          {...classNameProps(semanticClassName(classNames, 'indicator', 'absolute inset-x-4'))}
          style={[
            {
              position: 'absolute',
              left: 16,
              right: 16,
              height: rowHeight,
              top: rowHeight * ((itemCount - 1) / 2),
              borderTopWidth: StyleSheet.hairlineWidth,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderColor: theme.semantic.colorBorder,
            },
            styles?.indicator,
          ]}
          testID="picker-indicator"
        />
      </View>
    </View>
  )
})

Picker.displayName = 'Picker'
