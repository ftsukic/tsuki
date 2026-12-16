import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { createElement, forwardRef, useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentProps, ComponentRef, ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { LayoutChangeEvent, StyleProp, TextStyle, ViewProps } from 'react-native'
import { useMotionValue } from '../motion/useMotionValue'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import type { SegmentedOption, SegmentedOptionInput, SegmentedProps } from './types'
import {
  getSegmentedSizeClasses,
  SEGMENTED_ROOT_INSET,
  segmentedDisabledOptionClassName,
  segmentedIconClassName,
  segmentedIndicatorClassName,
  segmentedLabelClassName,
  segmentedOptionClassName,
  segmentedRootClassName,
  segmentedSelectedOptionClassName,
} from './style'

interface OptionLayout {
  x: number
  width: number
}

function normalizeOption(option: SegmentedOptionInput): SegmentedOption {
  return typeof option === 'string' || typeof option === 'number'
    ? { label: option, value: option }
    : option
}

function renderLabel(label: ReactNode, className: string, style?: StyleProp<TextStyle>) {
  return renderTextContent(label, { className, style })
}

export const Segmented = forwardRef<ComponentRef<typeof View>, SegmentedProps>(function Segmented(
  {
    options,
    value,
    defaultValue,
    onChange,
    size = 'medium',
    block = false,
    disabled = false,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const normalizedOptions = options.map(normalizeOption)
  const initialOption =
    defaultValue === undefined
      ? normalizedOptions.find((option) => !option.disabled)
      : (normalizedOptions.find((option) => Object.is(option.value, defaultValue)) ??
        normalizedOptions.find((option) => !option.disabled))
  const [uncontrolledValue, setUncontrolledValue] = useState(initialOption?.value)
  const isControlled = value !== undefined
  const activeValue = isControlled ? value : uncontrolledValue
  const activeIndex = normalizedOptions.findIndex((option) => Object.is(option.value, activeValue))
  const [itemLayouts, setItemLayouts] = useState<readonly (OptionLayout | undefined)[]>([])
  const hasInitializedIndicator = useRef(false)
  const activeLayout = activeIndex >= 0 ? itemLayouts[activeIndex] : undefined
  const indicatorXMotion = useMotionValue(0)
  const indicatorWidthMotion = useMotionValue(0)
  const indicatorX = indicatorXMotion.value
  const indicatorWidth = indicatorWidthMotion.value
  const animateIndicatorX = indicatorXMotion.animateTo
  const animateIndicatorWidth = indicatorWidthMotion.animateTo
  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }))

  useLayoutEffect(() => {
    if (!activeLayout) return

    const x = activeLayout.x
    if (!hasInitializedIndicator.current) {
      animateIndicatorX(x, { duration: 0 })
      animateIndicatorWidth(activeLayout.width, { duration: 0 })
      hasInitializedIndicator.current = true
      return
    }

    animateIndicatorX(x, { duration: 180 })
    animateIndicatorWidth(activeLayout.width, { duration: 180 })
  }, [activeLayout, animateIndicatorWidth, animateIndicatorX])

  const setItemLayout = useCallback((index: number, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout
    if (!Number.isFinite(x) || !Number.isFinite(width)) return

    setItemLayouts((current) => {
      if (current[index]?.x === x && current[index]?.width === width) return current
      const next = [...current]
      next[index] = { x, width }
      return next
    })
  }, [])

  const selectOption = useCallback(
    (option: SegmentedOption) => {
      if (disabled || option.disabled || Object.is(activeValue, option.value)) return
      if (!isControlled) setUncontrolledValue(option.value)
      onChange?.(option.value)
    },
    [activeValue, disabled, isControlled, onChange],
  )

  const sizeClasses = getSegmentedSizeClasses(size)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [segmentedRootClassName, block ? 'w-full' : undefined, disabled ? 'opacity-60' : undefined],
    className,
  )

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessibilityRole: accessibilityRole ?? 'radiogroup',
      accessibilityState: {
        ...accessibilityState,
        disabled: disabled || Boolean(accessibilityState?.disabled),
      },
      className: rootClassName,
      style: [styles?.root, style],
    } as ViewProps,
    activeLayout
      ? createElement(Animated.View, {
          testID: viewProps.testID ? `${viewProps.testID}-indicator` : undefined,
          pointerEvents: 'none',
          className: semanticClassName(classNames, 'indicator', segmentedIndicatorClassName),
          style: [
            {
              position: 'absolute',
              left: 0,
              top: SEGMENTED_ROOT_INSET,
              bottom: SEGMENTED_ROOT_INSET,
              backgroundColor: theme.components.Segmented.indicatorBackgroundColor,
              ...(theme.scheme === 'dark'
                ? {
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                  }
                : undefined),
              shadowColor: '#000000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: theme.scheme === 'dark' ? 0.28 : 0.08,
              shadowRadius: 2,
              elevation: 2,
            },
            styles?.indicator,
            animatedIndicatorStyle,
          ],
        } as ComponentProps<typeof Animated.View> & { className: string })
      : null,
    ...normalizedOptions.map((option, index) => {
      const optionDisabled = disabled || Boolean(option.disabled)
      const selected = Object.is(option.value, activeValue)
      const optionClassName = semanticClassName(classNames, 'option', [
        segmentedOptionClassName,
        sizeClasses.option,
        selected ? segmentedSelectedOptionClassName : undefined,
        optionDisabled ? segmentedDisabledOptionClassName : undefined,
      ])
      const labelClassName = semanticClassName(
        classNames,
        'label',
        [
          segmentedLabelClassName,
          sizeClasses.label,
          selected ? 'font-semibold text-tsuki-foreground' : 'text-tsuki-muted',
          optionDisabled ? 'text-tsuki-muted' : undefined,
        ],
        [
          selected ? classNames?.selectedLabel : undefined,
          optionDisabled ? classNames?.disabledLabel : undefined,
        ],
      )
      const labelStyle = [
        styles?.label,
        selected ? styles?.selectedLabel : undefined,
        optionDisabled ? styles?.disabledLabel : undefined,
      ]
      const icon =
        option.icon == null || option.icon === false
          ? null
          : createElement(
              View,
              {
                accessible: false,
                pointerEvents: 'none',
                className: semanticClassName(classNames, 'icon', segmentedIconClassName),
                style: styles?.icon,
              } as ViewProps & { className?: string },
              renderTextContent(option.icon),
            )

      return createElement(
        Pressable,
        {
          key: `${String(option.value)}-${index}`,
          accessibilityLabel: option.accessibilityLabel,
          accessibilityRole: 'radio',
          accessibilityState: { disabled: optionDisabled, selected },
          disabled: optionDisabled,
          onLayout: (event: LayoutChangeEvent) => setItemLayout(index, event),
          onPress: () => selectOption(option),
          className: optionClassName,
          style: [block ? { flex: 1 } : undefined, styles?.option],
        } as ViewProps & { className?: string },
        icon,
        renderLabel(option.label, labelClassName, labelStyle),
      )
    }),
  )
})

Segmented.displayName = 'Segmented'
