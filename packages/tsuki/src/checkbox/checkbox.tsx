import { createElement, forwardRef, useCallback, useContext, useEffect } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { GestureResponderEvent, Pressable, ViewProps } from 'react-native'
import { Icon } from '../icon'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { renderSelectionLabel } from '../selection/content'
import { resolveSelectionButtonClasses } from '../selection/button-layout'
import { SelectionMark } from '../selection/selection-mark'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { useTsukiTheme } from '../theme/theme'
import { CheckboxGroupContext } from './context'
import { useCheckboxState } from './state'
import type { CheckboxProps } from './types'

export const CheckboxRoot = forwardRef<ComponentRef<typeof Pressable>, CheckboxProps>(
  function Checkbox(
    {
      children,
      value,
      checked,
      defaultChecked = false,
      indeterminate = false,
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
    },
    ref,
  ) {
    const theme = useTsukiTheme()
    const group = useContext(CheckboxGroupContext)
    const { checked: standaloneChecked, setChecked } = useCheckboxState(checked, defaultChecked)
    const inGroup = group !== null
    const isChecked = inGroup
      ? value !== undefined && group.values.some((selected) => Object.is(selected, value))
      : standaloneChecked
    const isDisabled = disabled || Boolean(group?.disabled)
    const resolvedShape = shape ?? group?.shape ?? 'square'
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
          : 'flex-row items-center gap-tsuki-checkbox-gap self-start',
        isDisabled ? 'opacity-tsuki-checkbox-disabled-opacity' : undefined,
      ],
      className,
    )
    const indicatorClassName = semanticClassName(classNames, 'indicator', [
      'h-tsuki-checkbox w-tsuki-checkbox items-center justify-center border',
      resolvedShape === 'round' ? 'rounded-full' : 'rounded-tsuki-checkbox',
      isChecked || indeterminate
        ? 'border-tsuki-primary bg-tsuki-primary'
        : 'border-tsuki-border bg-tsuki-surface',
    ])
    const labelClassName = semanticClassName(
      classNames,
      'label',
      isButton ? buttonClasses.label : 'text-tsuki-foreground',
    )
    const label = renderSelectionLabel(children, styles?.label)
    const markName = indeterminate ? 'MinusOutlined' : 'CheckOutlined'
    const resolvedCheckedColor = checkedColor ?? theme.semantic.colorPrimary
    const indicatorStyle = [
      isChecked || indeterminate
        ? { borderColor: resolvedCheckedColor, backgroundColor: resolvedCheckedColor }
        : undefined,
      styles?.indicator,
    ]
    const registerItem = group?.registerItem
    const groupDisabled = group?.disabled ?? false

    useEffect(() => {
      if (!__DEV__ || !inGroup || value !== undefined || warnedMissingValue.current) return
      warnedMissingValue.current = true
      console.warn('Checkbox inside CheckboxGroup requires a value prop.')
    }, [inGroup, value])

    useEffect(() => {
      if (!registerItem || value === undefined) return
      return registerItem({ value, disabled: disabled || groupDisabled })
    }, [disabled, groupDisabled, registerItem, value])

    const handlePress = useCallback(
      (event: GestureResponderEvent) => {
        onPress?.(event)
        if (isDisabled) return

        const nextChecked = !isChecked
        if (group && value !== undefined) {
          if (group.toggle(value, nextChecked)) onChange?.(nextChecked)
          return
        }

        if (!group) {
          setChecked(nextChecked)
          onChange?.(nextChecked)
        }
      },
      [group, isChecked, isDisabled, onChange, onPress, setChecked, value],
    )

    const indicator = isButton
      ? null
      : createElement(
          View,
          {
            accessible: false,
            ...(isHarmony()
              ? { style: [resolveClassName(indicatorClassName).view, indicatorStyle] }
              : { className: indicatorClassName, style: indicatorStyle }),
            testID: pressableProps.testID ? `${pressableProps.testID}-indicator` : undefined,
          } as ViewProps & { className?: string },
          isChecked || indeterminate
            ? createElement(
                SelectionMark,
                { duration: theme.components.Checkbox.animationDuration },
                createElement(Icon, {
                  name: markName,
                  size: iconSize ?? Math.max(10, Math.round(theme.components.Checkbox.size * 0.7)),
                  color: theme.semantic.colorPrimaryForeground,
                  accessible: false,
                  testID: pressableProps.testID
                    ? `${pressableProps.testID}-${indeterminate ? 'minus' : 'check'}-icon`
                    : undefined,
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
        ...(isHarmony()
          ? { style: [styles?.root, resolveClassName(rootClassName).view, style] }
          : { className: rootClassName, style: [styles?.root, style] }),
        accessibilityRole: accessibilityRole ?? 'checkbox',
        accessibilityState: {
          ...accessibilityState,
          checked: indeterminate ? 'mixed' : isChecked,
          disabled: isDisabled,
        },
      } as PressableRuntimeProps & RefAttributes<ComponentRef<typeof Pressable>>,
      resolvedLabelPosition === 'left' ? content : indicator,
      resolvedLabelPosition === 'left' ? indicator : content,
    )
  },
)

const warnedMissingValue = { current: false }

CheckboxRoot.displayName = 'Checkbox'
