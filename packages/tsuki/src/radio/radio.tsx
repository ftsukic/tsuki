import { createElement, forwardRef, useCallback, useContext, useState } from 'react'
import type { ComponentRef, ForwardedRef, ReactElement, RefAttributes } from 'react'
import type { GestureResponderEvent, Pressable, ViewProps } from 'react-native'
import { View } from 'react-native'
import { Icon } from '../icon'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { resolveSelectionButtonClasses } from '../selection/button-layout'
import { renderSelectionLabel } from '../selection/content'
import { SelectionMark } from '../selection/selection-mark'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { useTsukiTheme } from '../theme/theme'
import { RadioGroupContext } from './context'
import type { RadioProps } from './types'

function RadioComponent(
  {
    children,
    value,
    checked,
    defaultChecked = false,
    disabled = false,
    iconSize,
    shape,
    labelPosition,
    variant,
    buttonVariant = 'solid',
    checkedColor,
    onChange,
    onPress,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    ...pressableProps
  }: RadioProps,
  ref: ForwardedRef<ComponentRef<typeof Pressable>>,
): ReactElement {
  const theme = useTsukiTheme()
  const group = useContext(RadioGroupContext)
  const [internalChecked, setInternalChecked] = useState(defaultChecked)
  const isStandaloneControlled = checked !== undefined
  const standaloneChecked = isStandaloneControlled ? checked : internalChecked
  const inGroup = group !== null
  const isChecked = inGroup
    ? value !== undefined && Object.is(group.value, value)
    : standaloneChecked
  const isDisabled = disabled || Boolean(group?.disabled)
  const resolvedShape = shape ?? group?.shape ?? 'dot'
  const resolvedLabelPosition = labelPosition ?? group?.labelPosition ?? 'right'
  const resolvedVariant = variant ?? group?.variant ?? 'default'
  const resolvedButtonVariant = group?.buttonVariant ?? buttonVariant
  const isButton = resolvedVariant === 'button'
  const buttonClasses = resolveSelectionButtonClasses(resolvedButtonVariant, isChecked)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [
      isButton
        ? `flex-row items-center justify-center rounded-lg border px-3 py-2 ${buttonClasses.root}`
        : 'flex-row items-center gap-tsuki-radio-gap self-start',
      isDisabled ? 'opacity-tsuki-radio-disabled-opacity' : undefined,
    ],
    className,
  )
  const indicatorClassName = semanticClassName(classNames, 'indicator', [
    'h-tsuki-radio w-tsuki-radio items-center justify-center border',
    resolvedShape === 'square' ? 'rounded-tsuki-radio' : 'rounded-full',
    resolvedShape === 'dot'
      ? isChecked
        ? 'border-tsuki-primary bg-tsuki-surface'
        : 'border-tsuki-border bg-tsuki-surface'
      : isChecked
        ? 'border-tsuki-primary bg-tsuki-primary'
        : 'border-tsuki-border bg-tsuki-surface',
  ])
  const labelClassName = semanticClassName(
    classNames,
    'label',
    isButton ? buttonClasses.label : 'text-tsuki-foreground',
  )
  const label = renderSelectionLabel(children, styles?.label)
  const resolvedCheckedColor = checkedColor ?? theme.semantic.colorPrimary
  const indicatorStyle = [
    isChecked
      ? {
          borderColor: resolvedCheckedColor,
          backgroundColor:
            resolvedShape === 'dot' ? theme.semantic.colorSurface : resolvedCheckedColor,
        }
      : undefined,
    styles?.indicator,
  ]

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      onPress?.(event)
      if (isDisabled || isChecked) return

      if (group) {
        if (value !== undefined && group.select(value)) onChange?.(true)
        return
      }

      if (!isStandaloneControlled) setInternalChecked(true)
      onChange?.(true)
    },
    [group, isChecked, isDisabled, isStandaloneControlled, onChange, onPress, value],
  )

  const indicator = isButton
    ? null
    : createElement(
        View,
        {
          accessible: false,
          className: indicatorClassName,
          style: indicatorStyle,
          testID: pressableProps.testID ? `${pressableProps.testID}-indicator` : undefined,
        } as ViewProps & { className?: string },
        isChecked
          ? resolvedShape === 'dot'
            ? createElement(SelectionMark, {
                duration: theme.components.Radio.animationDuration,
                className: semanticClassName(
                  classNames,
                  'dot',
                  'h-tsuki-radio-dot w-tsuki-radio-dot rounded-full bg-tsuki-primary',
                ),
                style: [
                  styles?.dot,
                  checkedColor === undefined ? undefined : { backgroundColor: checkedColor },
                ],
                testID: pressableProps.testID ? `${pressableProps.testID}-dot` : undefined,
              })
            : createElement(
                SelectionMark,
                { duration: theme.components.Radio.animationDuration },
                createElement(Icon, {
                  name: 'CheckOutlined',
                  size: iconSize ?? Math.max(10, Math.round(theme.components.Radio.size * 0.65)),
                  color: theme.semantic.colorPrimaryForeground,
                  accessible: false,
                  testID: pressableProps.testID ? `${pressableProps.testID}-check-icon` : undefined,
                }),
              )
          : null,
      )
  const content = createElement(TextClassContext.Provider, { value: labelClassName }, label)

  return createElement(
    PressableRuntime,
    {
      ...pressableProps,
      ref,
      disabled: isDisabled,
      onPress: handlePress,
      feedback: { mode: 'opacity' },
      className: rootClassName,
      style: [styles?.root, style],
      accessibilityRole: accessibilityRole ?? 'radio',
      accessibilityState: {
        ...accessibilityState,
        selected: isChecked,
        disabled: isDisabled,
      },
    } as PressableRuntimeProps & RefAttributes<ComponentRef<typeof Pressable>>,
    resolvedLabelPosition === 'left' ? content : indicator,
    resolvedLabelPosition === 'left' ? indicator : content,
  )
}

export const RadioRoot = forwardRef(RadioComponent)
RadioRoot.displayName = 'Radio'
