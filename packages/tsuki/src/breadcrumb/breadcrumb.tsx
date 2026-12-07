import { createElement, useRef } from 'react'
import type { ComponentPropsWithRef, ComponentRef } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type { BreadcrumbProps } from './types'

export function Breadcrumb({
  items,
  separator = '›',
  scrollable = true,
  maxItemWidth,
  onItemPress,
  testID,
  className,
  classNames,
  style,
  styles,
}: BreadcrumbProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const content = items.map((item, index) => {
    const active = index === items.length - 1
    const disabled = Boolean(item.disabled)
    const hasAction = Boolean(item.onPress || onItemPress)
    const onPress =
      !disabled && hasAction
        ? () => {
            item.onPress?.()
            onItemPress?.(item, index)
          }
        : undefined
    const itemClassName = cn(
      'flex-row items-center',
      classNames?.item,
      active ? classNames?.activeItem : undefined,
      disabled ? classNames?.disabledItem : undefined,
    )
    const itemStyle = [
      styles?.item,
      active ? styles?.activeItem : undefined,
      disabled ? styles?.disabledItem : undefined,
    ]
    const labelClassName = semanticClassName(
      classNames,
      'label',
      active ? 'text-tsuki-foreground' : 'text-tsuki-muted',
      active ? classNames?.activeLabel : undefined,
    )
    const labelStyle = [
      styles?.label,
      active ? styles?.activeLabel : undefined,
      maxItemWidth === undefined ? undefined : { maxWidth: maxItemWidth },
    ]
    const labelProps = {
      accessibilityLabel: item.accessibilityLabel,
      accessibilityRole: 'text' as const,
      accessibilityState: { selected: active, disabled },
      className: labelClassName,
      numberOfLines: 1,
      style: labelStyle,
    }
    const label = renderTextContent(item.title, labelProps)
    const itemContent = hasAction
      ? createElement(
          Pressable,
          {
            accessibilityLabel: item.accessibilityLabel,
            accessibilityRole: 'button',
            accessibilityState: { disabled, selected: active },
            disabled,
            onPress,
            className: itemClassName,
            style: itemStyle,
          } as ComponentPropsWithRef<typeof Pressable> & { className?: string },
          label,
        )
      : createElement(
          View,
          { className: itemClassName, style: itemStyle } as ViewProps & { className?: string },
          label,
        )

    return createElement(
      View,
      { key: item.key ?? index, className: 'flex-row items-center' } as ViewProps & {
        className?: string
      },
      itemContent,
      index < items.length - 1
        ? createElement(
            View,
            {
              accessible: false,
              className: semanticClassName(classNames, 'separator', 'mx-2'),
            } as ViewProps & { className?: string },
            renderTextContent(separator, {
              className: 'text-tsuki-muted',
              style: styles?.separator,
            }),
          )
        : null,
    )
  })
  const rootClassName = semanticClassName(classNames, 'root', 'w-full overflow-hidden', className)
  const contentClassName = semanticClassName(classNames, 'scrollContent', 'flex-row items-center')
  const contentStyle = [styles?.scrollContent]

  if (scrollable) {
    return createElement(
      ScrollView,
      {
        ref: scrollRef,
        horizontal: true,
        showsHorizontalScrollIndicator: false,
        onContentSizeChange: () => scrollRef.current?.scrollToEnd({ animated: false }),
        className: rootClassName,
        testID,
        style: [styles?.root, style],
        contentContainerStyle: { alignItems: 'center' },
      } as ComponentPropsWithRef<typeof ScrollView> & { className?: string },
      createElement(
        View,
        { className: contentClassName, style: contentStyle } as ViewProps & {
          className?: string
        },
        ...content,
      ),
    )
  }

  return createElement(
    View,
    { className: rootClassName, testID, style: [styles?.root, style] } as ViewProps,
    createElement(
      View,
      { className: contentClassName, style: contentStyle } as ViewProps & { className?: string },
      ...content,
    ),
  )
}
