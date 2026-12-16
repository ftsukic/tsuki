import { createElement, forwardRef, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, RefAttributes } from 'react'
import { Children, Fragment, isValidElement } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { chunkSelectionItems, normalizeSelectionButtonColumns } from '../selection/button-layout'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import { RadioGroupContext } from './context'
import type { RadioGroupProps } from './types'
import { RadioRoot } from './radio'

function flattenChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenChildren(child.props.children)
      : [child],
  )
}

export const RadioGroup = forwardRef<View, RadioGroupProps>(function RadioGroup(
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
  const [internalValue, setInternalValue] = useState(defaultValue)
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue
  const didWarnOptionsRef = useRef(false)
  const hasChildren = children != null
  const renderedChildren = hasChildren
    ? flattenChildren(children)
    : (options ?? []).map((option, index) =>
        createElement(
          RadioRoot,
          {
            key: `${String(option.value)}-${index}`,
            value: option.value,
            disabled: option.disabled,
          },
          option.label,
        ),
      )
  const resolvedGap = gap ?? theme.components.Radio.groupGap
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [
      buttonLayout === 'equal'
        ? 'flex-col w-full'
        : direction === 'horizontal'
          ? 'flex-row flex-wrap'
          : 'flex-col',
      gap === undefined ? 'gap-tsuki-radio-group-gap' : undefined,
    ],
    className,
  )
  const columns = Math.min(renderedChildren.length, normalizeSelectionButtonColumns(buttonColumns))

  useEffect(() => {
    if (!__DEV__ || !hasChildren || !options || didWarnOptionsRef.current) return
    didWarnOptionsRef.current = true
    console.warn('RadioGroup received both options and children; children take precedence.')
  }, [hasChildren, options])

  const select = useCallback(
    (nextValue: string | number) => {
      if (disabled || Object.is(currentValue, nextValue)) return false
      if (!isControlled) setInternalValue(nextValue)
      onChange?.(nextValue)
      return true
    },
    [currentValue, disabled, isControlled, onChange],
  )
  const contextValue = {
    value: currentValue,
    disabled,
    shape,
    labelPosition,
    variant,
    buttonVariant,
    select,
  }
  const rows = buttonLayout === 'equal' ? chunkSelectionItems(renderedChildren, columns) : null
  const groupContent = rows
    ? rows.map((row, rowIndex) =>
        createElement(
          View,
          {
            key: `row-${rowIndex}`,
            className: 'w-full flex-row gap-tsuki-radio-group-gap',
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
    RadioGroupContext.Provider,
    { value: contextValue },
    createElement(
      View,
      {
        ...viewProps,
        ref,
        accessible: viewProps.accessible ?? true,
        className: rootClassName,
        style: [gap === undefined ? undefined : { gap: resolvedGap }, styles?.root, style],
        accessibilityRole: viewProps.accessibilityRole ?? 'radiogroup',
        accessibilityState: { ...accessibilityState, disabled },
      } as ViewProps & RefAttributes<View> & { className?: string },
      groupContent,
    ),
  )
})
