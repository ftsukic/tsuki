import {
  Fragment,
  cloneElement,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactElement, ReactNode, Ref } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { PressableProps, TextStyle, ViewProps, ViewStyle } from 'react-native'
import { DatePicker } from '../date-picker'
import type { DatePickerMode, DatePickerProps } from '../date-picker'
import {
  createDatePickerColumns,
  getDatePickerBounds,
  normalizeDatePickerValue,
} from '../date-picker/value'
import type {
  PickerColumns,
  PickerOption,
  PickerOptionInput,
  PickerProps,
  PickerRef,
  PickerSelection,
  PickerValue,
} from '../picker'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { PICKER_GROUP_CLASS_NAMES, PICKER_GROUP_TOOLBAR_PADDING } from './style'
import type { PickerGroupProps, PickerGroupRef } from './types'

const EMPTY_SELECTION: PickerSelection = { values: [], options: [] }

function isRenderable(value: ReactNode): boolean {
  return value !== undefined && value !== null && value !== false && value !== ''
}

function flattenChildren(children: ReactNode): ReactNode[] {
  if (Array.isArray(children)) return children.flatMap(flattenChildren)
  if (isValidElement<{ children?: ReactNode }>(children) && children.type === Fragment) {
    return flattenChildren(children.props.children)
  }
  return [children]
}

function normalizeActiveTab(index: number, count: number): number {
  if (count <= 0) return 0
  const normalized = Number.isFinite(index) ? Math.trunc(index) : 0
  return Math.min(Math.max(normalized, 0), count - 1)
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function normalizeOption(input: PickerOptionInput): PickerOption {
  if (typeof input === 'string' || typeof input === 'number') return { label: input, value: input }
  return input
}

function normalizeColumns(
  columns: PickerColumns | undefined,
): readonly (readonly PickerOption[])[] {
  if (!columns || columns.length === 0) return []
  const entries = columns as readonly unknown[]
  const columnData = Array.isArray(entries[0])
    ? (columns as readonly (readonly PickerOptionInput[])[])
    : [columns as readonly PickerOptionInput[]]
  return columnData.map((column) => column.map(normalizeOption))
}

function resolvePickerValues(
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

function getPickerSelectionFromProps(props: PickerProps): PickerSelection {
  const columns = normalizeColumns(props.columns)
  const values = resolvePickerValues(columns, props.value ?? props.defaultValue)
  const options = columns
    .map(
      (columnOptions, index) =>
        columnOptions.find((option) => Object.is(option.value, values[index])) ?? columnOptions[0],
    )
    .filter((option): option is PickerOption => option !== undefined)
  return { values, options }
}

function getDatePickerSelectionFromProps(
  props: DatePickerProps,
  fallbackDate?: Date,
): PickerSelection {
  const mode: DatePickerMode = props.mode ?? 'date'
  const step =
    typeof props.minuteStep === 'number' &&
    Number.isFinite(props.minuteStep) &&
    props.minuteStep > 0
      ? Math.max(1, Math.trunc(props.minuteStep))
      : 1
  const bounds = getDatePickerBounds(props.minDate, props.maxDate)
  const selectedInput = props.value ?? props.defaultValue ?? fallbackDate ?? new Date()
  const initialDate =
    selectedInput instanceof Date && Number.isFinite(selectedInput.getTime())
      ? selectedInput
      : new Date()
  const anchorYear = Number.isInteger(initialDate.getFullYear())
    ? initialDate.getFullYear()
    : new Date().getFullYear()
  const controlledYear = props.value instanceof Date ? props.value.getFullYear() : undefined
  let yearRange: { minYear: number; maxYear: number } | undefined
  if (!(bounds.minDate && bounds.maxDate)) {
    const minYear =
      bounds.minDate?.getFullYear() ??
      Math.max(1, Math.min(anchorYear - 10, controlledYear ?? anchorYear - 10))
    const maxYear =
      bounds.maxDate?.getFullYear() ??
      Math.min(9999, Math.max(anchorYear + 10, controlledYear ?? anchorYear + 10))
    yearRange = {
      minYear: bounds.maxDate ? Math.min(minYear, maxYear) : minYear,
      maxYear: bounds.minDate ? Math.max(maxYear, minYear) : maxYear,
    }
  }
  const date = normalizeDatePickerValue(initialDate, mode, bounds, step)
  const columns: readonly (readonly PickerOption[])[] = createDatePickerColumns(
    date,
    mode,
    bounds,
    step,
    yearRange,
  )
  const values: readonly PickerValue[] =
    mode === 'date'
      ? [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      : mode === 'time'
        ? [date.getHours(), date.getMinutes()]
        : [
            date.getFullYear(),
            date.getMonth() + 1,
            date.getDate(),
            date.getHours(),
            date.getMinutes(),
          ]
  const options = columns
    .map(
      (columnOptions, index) =>
        columnOptions.find((option) => Object.is(option.value, values[index])) ?? columnOptions[0],
    )
    .filter((option): option is PickerOption => option !== undefined)
  return { values, options }
}

function getFallbackSelection(child: ReactNode): PickerSelection {
  if (!isValidElement(child)) return EMPTY_SELECTION
  const props = child.props as Record<string, unknown>
  if ('columns' in props) {
    return getPickerSelectionFromProps(props as unknown as PickerProps)
  }
  if (
    child.type === DatePicker ||
    'mode' in props ||
    props.value instanceof Date ||
    props.defaultValue instanceof Date
  ) {
    return getDatePickerSelectionFromProps(props as unknown as DatePickerProps)
  }
  return EMPTY_SELECTION
}

interface MergedRefEntry {
  external?: Ref<PickerRef>
  callback: (instance: PickerRef | null) => void
}

export const PickerGroup = forwardRef<PickerGroupRef, PickerGroupProps>(function PickerGroup(
  {
    children,
    tabs = [],
    activeTab,
    defaultActiveTab = 0,
    onChange,
    nextStepText,
    title,
    cancelButtonText = '取消',
    confirmButtonText = '确定',
    showToolbar = true,
    onConfirm,
    onCancel,
    className,
    classNames,
    style,
    styles,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.PickerGroup
  const toolbarHeight = positiveOr(tokens.toolbarHeight, 44)
  const tabHeight = positiveOr(tokens.tabHeight, 40)
  const titleFontSize = positiveOr(tokens.titleFontSize, 15)
  const actionFontSize = positiveOr(tokens.actionFontSize, 14)
  const tabFontSize = positiveOr(tokens.tabFontSize, 14)
  const rootTestID = testID ?? 'picker-group'
  const tabCount = tabs.length
  const controlled = activeTab !== undefined
  const [internalActiveTab, setInternalActiveTab] = useState(() =>
    normalizeActiveTab(defaultActiveTab, tabCount),
  )
  const index = controlled
    ? normalizeActiveTab(activeTab as number, tabCount)
    : normalizeActiveTab(internalActiveTab, tabCount)
  const childNodes = useMemo(
    () => (children === undefined || children === null ? [] : flattenChildren(children)),
    [children],
  )
  const childRefsRef = useRef<Array<PickerRef | null>>([])
  const mergedRefCacheRef = useRef(new Map<number, MergedRefEntry>())

  const getMergedRef = (paneIndex: number, external: Ref<PickerRef> | undefined) => {
    const cached = mergedRefCacheRef.current.get(paneIndex)
    if (cached && cached.external === external) return cached.callback
    const callback = (instance: PickerRef | null) => {
      childRefsRef.current[paneIndex] = instance
      if (typeof external === 'function') {
        external(instance)
      } else if (external && typeof external === 'object') {
        ;(external as { current: PickerRef | null }).current = instance
      }
    }
    mergedRefCacheRef.current.set(paneIndex, { external, callback })
    return callback
  }

  const selectIndex = useCallback(
    (next: number) => {
      const normalized = normalizeActiveTab(next, tabCount)
      if (normalized === index) return false
      if (!controlled) setInternalActiveTab(normalized)
      onChange?.(normalized)
      return true
    },
    [controlled, index, onChange, tabCount],
  )

  const getStepSelection = useCallback(
    (stepIndex: number, confirmChild: boolean): PickerSelection => {
      const childRef = childRefsRef.current[stepIndex]
      if (childRef) {
        if (confirmChild) {
          const result = childRef.confirm()
          return result ?? getFallbackSelection(childNodes[stepIndex])
        }
        return {
          values: childRef.getSelectedValues(),
          options: childRef.getSelectedOptions(),
        }
      }
      return getFallbackSelection(childNodes[stepIndex])
    },
    [childNodes],
  )

  const finalConfirm = useCallback(() => {
    const results = Array.from({ length: tabCount }, (_, stepIndex) =>
      getStepSelection(stepIndex, true),
    )
    onConfirm?.(results)
  }, [getStepSelection, onConfirm, tabCount])

  const confirm = useCallback(() => {
    if (isRenderable(nextStepText) && index < tabCount - 1) {
      selectIndex(index + 1)
      return
    }
    finalConfirm()
  }, [finalConfirm, index, nextStepText, selectIndex, tabCount])

  const cancel = useCallback(() => {
    onCancel?.()
  }, [onCancel])

  const getSelectedValues = useCallback(
    () =>
      Array.from({ length: tabCount }, (_, stepIndex) => getStepSelection(stepIndex, false).values),
    [getStepSelection, tabCount],
  )
  const getSelectedOptions = useCallback(
    () =>
      Array.from(
        { length: tabCount },
        (_, stepIndex) => getStepSelection(stepIndex, false).options,
      ),
    [getStepSelection, tabCount],
  )

  useImperativeHandle(ref, () => ({ confirm, cancel, getSelectedValues, getSelectedOptions }), [
    cancel,
    confirm,
    getSelectedOptions,
    getSelectedValues,
  ])

  const isNextStep = isRenderable(nextStepText) && index < tabCount - 1
  const rightActionText = isNextStep ? nextStepText : confirmButtonText

  const rootClassName = semanticClassName(
    classNames,
    'root',
    PICKER_GROUP_CLASS_NAMES.root,
    className,
  )
  const toolbarClassName = semanticClassName(
    classNames,
    'toolbar',
    PICKER_GROUP_CLASS_NAMES.toolbar,
  )
  const titleClassName = semanticClassName(classNames, 'title', PICKER_GROUP_CLASS_NAMES.title)
  const actionClassName = semanticClassName(classNames, 'action', PICKER_GROUP_CLASS_NAMES.action)
  const tabsClassName = semanticClassName(classNames, 'tabs', PICKER_GROUP_CLASS_NAMES.tabs)
  const tabClassName = semanticClassName(classNames, 'tab', PICKER_GROUP_CLASS_NAMES.tab)
  const activeTabClassName = semanticClassName(
    classNames,
    'activeTab',
    PICKER_GROUP_CLASS_NAMES.activeTab,
  )
  const tabLabelClassName = semanticClassName(
    classNames,
    'tabLabel',
    PICKER_GROUP_CLASS_NAMES.tabLabel,
  )
  const activeTabLabelClassName = semanticClassName(
    classNames,
    'activeTabLabel',
    PICKER_GROUP_CLASS_NAMES.activeTabLabel,
  )
  const indicatorClassName = semanticClassName(
    classNames,
    'indicator',
    PICKER_GROUP_CLASS_NAMES.indicator,
  )
  const contentClassName = semanticClassName(
    classNames,
    'content',
    PICKER_GROUP_CLASS_NAMES.content,
  )

  const actionTextStyle: TextStyle = {
    fontFamily: theme.typography.fontFamily,
    fontSize: actionFontSize,
  }
  const titleTextStyle: TextStyle = {
    color: theme.semantic.colorForeground,
    fontFamily: theme.typography.fontFamily,
    fontSize: titleFontSize,
    fontWeight: '600',
    textAlign: 'center',
  }
  const toolbarBaseStyle: ViewStyle = {
    height: toolbarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PICKER_GROUP_TOOLBAR_PADDING,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.semantic.colorBorder,
    position: 'relative',
  }
  const tabsBaseStyle: ViewStyle = {
    height: tabHeight,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.semantic.colorBorder,
  }
  const tabBaseStyle: ViewStyle = {
    flex: 1,
    height: tabHeight,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  }
  const indicatorBaseStyle: ViewStyle = {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.semantic.colorPrimary,
  }

  const toolbarNode = showToolbar
    ? createElement(
        View,
        {
          className: toolbarClassName,
          testID: 'picker-toolbar',
          style: [toolbarBaseStyle, styles?.toolbar],
        } as ViewProps & { className?: string },
        createElement(
          Pressable,
          {
            accessibilityRole: 'button',
            onPress: cancel,
            hitSlop: 8,
            testID: 'picker-cancel',
            style: { zIndex: 1 },
          } as PressableProps,
          renderTextContent(cancelButtonText, {
            className: actionClassName,
            style: [actionTextStyle, { color: theme.semantic.colorMuted }, styles?.action],
          }),
        ),
        isRenderable(title)
          ? createElement(
              View,
              {
                pointerEvents: 'none',
                style: {
                  position: 'absolute',
                  left: 64,
                  right: 64,
                  alignItems: 'center',
                },
              } as ViewProps,
              renderTextContent(title, {
                className: titleClassName,
                style: [titleTextStyle, styles?.title],
                testID: 'picker-title',
              }),
            )
          : createElement(View, { pointerEvents: 'none' } as ViewProps),
        createElement(
          Pressable,
          {
            accessibilityRole: 'button',
            onPress: confirm,
            hitSlop: 8,
            testID: 'picker-confirm',
            style: { zIndex: 1 },
          } as PressableProps,
          renderTextContent(rightActionText, {
            className: actionClassName,
            style: [actionTextStyle, { color: theme.semantic.colorPrimary }, styles?.action],
          }),
        ),
      )
    : null

  const tabNodes =
    tabCount > 0
      ? createElement(
          View,
          {
            className: tabsClassName,
            testID: 'picker-group-tabs',
            style: [tabsBaseStyle, styles?.tabs],
          } as ViewProps & { className?: string },
          ...tabs.map((tab, tabIndex) => {
            const active = tabIndex === index
            const labelStyle: TextStyle = {
              color: active ? theme.semantic.colorPrimary : theme.semantic.colorMuted,
              fontFamily: theme.typography.fontFamily,
              fontSize: tabFontSize,
              fontWeight: active ? '600' : '400',
              textAlign: 'center',
            }
            return createElement(
              Pressable,
              {
                key: tabIndex,
                testID: `${rootTestID}-tab-${tabIndex}`,
                accessibilityRole: 'tab',
                accessibilityState: { selected: active },
                onPress: () => selectIndex(tabIndex),
                className: cn(tabClassName, active ? activeTabClassName : undefined),
                style: [tabBaseStyle, styles?.tab, active ? styles?.activeTab : undefined],
              } as PressableProps & { className?: string },
              renderTextContent(tab, {
                className: cn(tabLabelClassName, active ? activeTabLabelClassName : undefined),
                style: [labelStyle, styles?.tabLabel, active ? styles?.activeTabLabel : undefined],
              }),
              active
                ? createElement(View, {
                    accessible: false,
                    pointerEvents: 'none',
                    className: indicatorClassName,
                    style: [indicatorBaseStyle, styles?.indicator],
                  } as ViewProps & { className?: string })
                : null,
            )
          }),
        )
      : null

  const panes = tabs.map((_, paneIndex) => {
    const active = paneIndex === index
    const child = childNodes[paneIndex]
    let paneContent: ReactNode = null
    if (isValidElement(child)) {
      const externalRef = (child.props as { ref?: Ref<PickerRef> }).ref
      const mergedRef = getMergedRef(paneIndex, externalRef)
      paneContent = cloneElement(child as ReactElement<Record<string, unknown>>, {
        showToolbar: false,
        ref: mergedRef,
      })
    }
    const paneStyle: ViewStyle = active
      ? { position: 'relative', zIndex: 1 }
      : { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0, zIndex: 0 }
    return createElement(
      View,
      {
        key: paneIndex,
        testID: `${rootTestID}-pane-${paneIndex}`,
        pointerEvents: active ? 'auto' : 'none',
        accessibilityElementsHidden: !active,
        importantForAccessibility: active ? 'auto' : 'no-hide-descendants',
        style: paneStyle,
      } as ViewProps,
      paneContent,
    )
  })

  const contentNode = createElement(
    View,
    {
      className: contentClassName,
      testID: 'picker-group-content',
      style: [{ position: 'relative' }, styles?.content],
    } as ViewProps & { className?: string },
    ...panes,
  )

  return createElement(
    View,
    {
      ...viewProps,
      testID: rootTestID,
      className: rootClassName,
      style: [{ backgroundColor: theme.semantic.colorSurfaceElevated }, styles?.root, style],
    } as ViewProps & { className?: string },
    toolbarNode,
    tabNodes,
    contentNode,
  )
})

PickerGroup.displayName = 'PickerGroup'
