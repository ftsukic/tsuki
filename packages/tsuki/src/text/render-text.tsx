import { createElement, Fragment, isValidElement } from 'react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Text } from './text'

type TextProps = ComponentProps<typeof Text>

export const CHROME_MAX_FONT_SIZE_MULTIPLIER = 1.2

function primitiveText(value: ReactNode): string[] | undefined {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return [String(value)]
  }
  if (Array.isArray(value)) {
    const parts = value.map(primitiveText)
    return parts.every((part): part is string[] => part !== undefined) ? parts.flat() : undefined
  }
  if (isValidElement<{ children?: ReactNode }>(value) && value.type === Fragment) {
    return primitiveText(value.props.children)
  }
  return undefined
}

/** Renders primitive and nested array text nodes inside Tsuki Text components. */
export function renderTextContent(
  value: ReactNode,
  props?: TextProps | ((value: string | number) => TextProps),
): ReactNode {
  if (isValidElement<{ children?: ReactNode }>(value) && value.type === Fragment) {
    return createElement(
      Fragment,
      { key: value.key ?? undefined },
      renderTextContent(value.props.children, props),
    )
  }

  if (Array.isArray(value)) {
    const textParts = primitiveText(value)
    if (textParts !== undefined && typeof props !== 'function') {
      return createElement(Text, props as TextProps | undefined, ...textParts)
    }
    return value.map((child, index) =>
      createElement(Fragment, { key: index }, renderTextContent(child, props)),
    )
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    const text = String(value)
    const resolvedProps: TextProps | undefined =
      typeof props === 'function'
        ? (props as (value: string | number) => TextProps)(text)
        : (props as TextProps | undefined)
    return createElement(Text, resolvedProps, text)
  }

  if (value == null || typeof value === 'boolean') return null
  return value as ReactElement
}
