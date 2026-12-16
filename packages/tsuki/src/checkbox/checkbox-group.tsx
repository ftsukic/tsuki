import {
  createElement,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import type { ReactNode, RefAttributes } from 'react'
import { Children, Fragment, isValidElement } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { chunkSelectionItems, normalizeSelectionButtonColumns } from '../selection/button-layout'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import { CheckboxGroupContext } from './context'
import type { CheckboxGroupItem } from './context'
import { computeToggleAllValue, useCheckboxGroupState } from './state'
import type {
  CheckboxGroupProps,
  CheckboxGroupRef,
  CheckboxGroupToggleAllOptions,
  CheckboxOption,
  CheckboxValue,
} from './types'
import { CheckboxRoot } from './checkbox'

function flattenChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenChildren(child.props.children)
      : [child],
  )
}

function getOptionItems(options: readonly CheckboxOption[] | undefined, disabled: boolean) {
  return (options ?? []).map((option) => ({
    value: option.value,
    disabled: disabled || option.disabled === true,
  }))
}

const EMPTY_CHECKBOX_VALUES: CheckboxValue[] = []

export const CheckboxGroup = forwardRef<CheckboxGroupRef, CheckboxGroupProps>(
  function CheckboxGroup(
    {
      children,
      options,
      value,
      defaultValue,
      disabled = false,
      shape,
      labelPosition,
      variant,
      buttonVariant,
      direction = 'vertical',
      gap,
      buttonLayout = 'intrinsic',
      buttonColumns,
      max,
      onChange,
      className,
      classNames,
      style,
      styles,
      accessibilityState,
      ...viewProps
    },
    ref,
  ) {
    const theme = useTsukiTheme()
    const { value: stateValue, setValue } = useCheckboxGroupState(value, defaultValue)
    const registryRef = useRef(new Map<symbol, CheckboxGroupItem>())
    const didWarnOptionsRef = useRef(false)
    const childItems = flattenChildren(children)
    const hasChildren = children != null
    const renderedChildren = hasChildren
      ? childItems
      : (options ?? []).map((option, index) =>
          createElement(
            CheckboxRoot,
            {
              key: `${String(option.value)}-${index}`,
              value: option.value,
              disabled: option.disabled,
            },
            option.label,
          ),
        )
    const isControlled = value !== undefined
    const currentValue = stateValue ?? EMPTY_CHECKBOX_VALUES
    const resolvedGap = gap ?? theme.components.Checkbox.groupGap
    const maxCount =
      typeof max === 'number' && Number.isFinite(max) ? Math.max(0, Math.floor(max)) : undefined
    const optionItems = getOptionItems(!hasChildren ? options : undefined, disabled)
    const columns = Math.min(
      renderedChildren.length,
      normalizeSelectionButtonColumns(buttonColumns),
    )
    const rootClassName = semanticClassName(
      classNames,
      'root',
      [
        buttonLayout === 'equal'
          ? 'flex-col w-full'
          : direction === 'horizontal'
            ? 'flex-row flex-wrap'
            : 'flex-col',
        gap === undefined ? 'gap-tsuki-checkbox-group-gap' : undefined,
      ],
      className,
    )

    useEffect(() => {
      if (!__DEV__ || !hasChildren || !options || didWarnOptionsRef.current) return
      didWarnOptionsRef.current = true
      console.warn('CheckboxGroup received both options and children; children take precedence.')
    }, [hasChildren, options])

    const registerItem = useCallback((item: CheckboxGroupItem) => {
      const key = Symbol('checkbox-group-item')
      registryRef.current.set(key, item)
      return () => registryRef.current.delete(key)
    }, [])

    const updateValue = useCallback(
      (nextValue: CheckboxValue[]) => {
        const next = nextValue
        if (!isControlled) setValue(next)
        onChange?.(next.slice())
      },
      [isControlled, onChange, setValue],
    )

    const toggle = useCallback(
      (nextValue: number | string, checked: boolean) => {
        if (disabled) return false
        const alreadyChecked = currentValue.some((selected) => Object.is(selected, nextValue))
        if (alreadyChecked === checked) return false

        if (checked && maxCount !== undefined && currentValue.length >= maxCount) return false
        const next = checked
          ? [...currentValue, nextValue]
          : currentValue.filter((selected) => !Object.is(selected, nextValue))
        updateValue(next)
        return true
      },
      [currentValue, disabled, maxCount, updateValue],
    )

    const getRegisteredItems = useCallback((): CheckboxGroupItem[] => {
      const source = optionItems.length > 0 ? optionItems : [...registryRef.current.values()]
      const distinct: CheckboxGroupItem[] = []
      for (const item of source) {
        const existing = distinct.find((candidate) => Object.is(candidate.value, item.value))
        if (existing) existing.disabled = existing.disabled && item.disabled
        else distinct.push({ ...item, disabled: item.disabled || disabled })
      }
      return distinct
    }, [disabled, optionItems])

    const toggleAll = useCallback(
      (input?: boolean | CheckboxGroupToggleAllOptions) => {
        const options =
          typeof input === 'boolean'
            ? { checked: input }
            : (input ?? ({} as CheckboxGroupToggleAllOptions))
        const next = computeToggleAllValue(currentValue, getRegisteredItems(), options)
        const boundedNext =
          maxCount !== undefined && next.length > maxCount && next.length > currentValue.length
            ? [
                ...currentValue,
                ...next
                  .filter((item) => !currentValue.some((current) => Object.is(current, item)))
                  .slice(0, Math.max(0, maxCount - currentValue.length)),
              ]
            : next
        if (
          boundedNext.length === currentValue.length &&
          boundedNext.every((item, index) => Object.is(item, currentValue[index]))
        ) {
          return
        }
        updateValue(boundedNext)
      },
      [currentValue, getRegisteredItems, maxCount, updateValue],
    )

    useImperativeHandle(ref, () => ({ toggleAll }), [toggleAll])

    const contextValue = {
      values: currentValue,
      disabled,
      shape,
      labelPosition,
      variant,
      buttonVariant,
      toggle,
      registerItem,
    }
    const rows = buttonLayout === 'equal' ? chunkSelectionItems(renderedChildren, columns) : null
    const groupContent = rows
      ? rows.map((row, rowIndex) =>
          createElement(
            View,
            {
              key: `row-${rowIndex}`,
              className: 'w-full flex-row gap-tsuki-checkbox-group-gap',
              style: [
                { width: '100%', flexDirection: 'row' },
                gap === undefined ? undefined : { gap },
              ],
            } as ViewProps & { className?: string },
            ...row.map((item, itemIndex) =>
              createElement(
                View,
                { key: `item-${itemIndex}`, style: { flex: 1, minWidth: 0 } },
                item,
              ),
            ),
            ...Array.from({ length: Math.max(0, columns - row.length) }, (_, index) =>
              createElement(View, { key: `spacer-${index}`, style: { flex: 1, minWidth: 0 } }),
            ),
          ),
        )
      : renderedChildren

    return createElement(
      CheckboxGroupContext.Provider,
      { value: contextValue },
      createElement(
        View,
        {
          ...viewProps,
          accessible: viewProps.accessible,
          className: rootClassName,
          style: [gap === undefined ? undefined : { gap: resolvedGap }, styles?.root, style],
          accessibilityState: { ...accessibilityState, disabled },
        } as ViewProps & RefAttributes<View> & { className?: string },
        groupContent,
      ),
    )
  },
)
