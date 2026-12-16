import {
  Children,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useMemo,
  useState,
} from 'react'
import type { ComponentRef, ReactElement, RefAttributes } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import { CollapseItem } from './collapse-item'
import { CollapseContext } from './context'
import { COLLAPSE_CLASS_NAMES } from './style'
import type { CollapseItemProps, CollapseName, CollapseProps, CollapseValue } from './types'

function normalizeActiveNames(
  value: CollapseValue | undefined,
  accordion: boolean,
): CollapseName | readonly CollapseName[] {
  if (accordion) {
    if (Array.isArray(value)) return (value as readonly CollapseName[])[0] ?? ''
    return (value as CollapseName | undefined) ?? ''
  }
  if (Array.isArray(value)) return value as readonly CollapseName[]
  const single = value as CollapseName | undefined
  return single === undefined || single === '' ? [] : [single]
}

function isCollapseItemElement(value: unknown): value is ReactElement<CollapseItemProps> {
  return isValidElement(value) && value.type === CollapseItem
}

function sameName(left: CollapseName, right: CollapseName) {
  return Object.is(left, right)
}

const CollapseRoot = forwardRef<ComponentRef<typeof View>, CollapseProps>(function Collapse(
  {
    children,
    value,
    defaultValue,
    accordion = false,
    bordered = true,
    onChange,
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Collapse
  const paddingHorizontal =
    typeof tokens.paddingHorizontal === 'number' &&
    Number.isFinite(tokens.paddingHorizontal) &&
    tokens.paddingHorizontal >= 0
      ? tokens.paddingHorizontal
      : 16
  const [uncontrolledValue, setUncontrolledValue] = useState<CollapseValue>(() =>
    normalizeActiveNames(defaultValue, accordion),
  )
  const isControlled = value !== undefined
  const activeValue = normalizeActiveNames(isControlled ? value : uncontrolledValue, accordion)
  const items = useMemo(() => Children.toArray(children).filter(isCollapseItemElement), [children])

  const isActive = useCallback(
    (name: CollapseName) => {
      if (accordion) {
        const activeName = Array.isArray(activeValue)
          ? ((activeValue as readonly CollapseName[])[0] ?? '')
          : (activeValue as CollapseName)
        return sameName(activeName, name)
      }
      return (
        Array.isArray(activeValue) &&
        (activeValue as readonly CollapseName[]).some((activeName) => sameName(activeName, name))
      )
    },
    [accordion, activeValue],
  )

  const toggle = useCallback(
    (name: CollapseName) => {
      let nextValue: CollapseValue

      if (accordion) {
        const activeName = Array.isArray(activeValue)
          ? ((activeValue as readonly CollapseName[])[0] ?? '')
          : (activeValue as CollapseName)
        nextValue = sameName(activeName, name) ? '' : name
      } else {
        const currentNames = Array.isArray(activeValue)
          ? (activeValue as readonly CollapseName[])
          : []
        const exists = currentNames.some((activeName) => sameName(activeName, name))
        nextValue = exists
          ? currentNames.filter((activeName) => !sameName(activeName, name))
          : [...currentNames, name]
      }

      if (!isControlled) setUncontrolledValue(nextValue)
      onChange?.(nextValue)
    },
    [accordion, activeValue, isControlled, onChange],
  )

  const contextValue = useMemo(() => ({ bordered, isActive, toggle }), [bordered, isActive, toggle])
  const rootClassName = semanticClassName(classNames, 'root', COLLAPSE_CLASS_NAMES.root, className)
  const borderWidth = bordered ? StyleSheet.hairlineWidth : 0

  return createElement(
    CollapseContext.Provider,
    { value: contextValue },
    createElement(
      View,
      {
        ...viewProps,
        ref,
        className: rootClassName,
        style: [
          {
            alignSelf: 'stretch',
            borderTopColor: theme.semantic.colorBorder,
            borderTopWidth: borderWidth,
            borderBottomColor: theme.semantic.colorBorder,
            borderBottomWidth: borderWidth,
          },
          styles?.root,
          style,
        ],
      } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      ...items.map((item, index) =>
        createElement(
          View,
          {
            key: item.key ?? index,
            style: { position: 'relative' },
          } as ViewProps,
          item,
          bordered && index > 0
            ? createElement(View, {
                pointerEvents: 'none',
                style: {
                  position: 'absolute',
                  top: 0,
                  left: paddingHorizontal,
                  right: paddingHorizontal,
                  height: StyleSheet.hairlineWidth,
                  backgroundColor: theme.semantic.colorBorder,
                },
              } as ViewProps)
            : null,
        ),
      ),
    ),
  )
})

CollapseRoot.displayName = 'Collapse'

export const Collapse = Object.assign(CollapseRoot, { Item: CollapseItem })
