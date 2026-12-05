import { createElement, forwardRef, useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentRef, ForwardedRef, ReactElement, RefAttributes } from 'react'
import type { Pressable } from 'react-native'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import { useMotionValue } from '../motion/useMotionValue'
import { getSwitchGeometry } from './geometry'
import { SwitchTrack } from './switch-track'
import type { SwitchProps } from './types'

function SwitchComponent<ActiveValueT = boolean, InactiveValueT = boolean>(
  {
    value,
    defaultValue,
    activeValue,
    inactiveValue,
    size = 'medium',
    disabled = false,
    loading = false,
    activeColor,
    inactiveColor,
    beforeChange,
    onChange,
    onPress,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    ...pressableProps
  }: SwitchProps<ActiveValueT, InactiveValueT>,
  ref: ForwardedRef<ComponentRef<typeof Pressable>>,
): ReactElement {
  const theme = useTsukiTheme()
  const resolvedActiveValue = (activeValue === undefined ? true : activeValue) as ActiveValueT
  const resolvedInactiveValue = (
    inactiveValue === undefined ? false : inactiveValue
  ) as InactiveValueT
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState<ActiveValueT | InactiveValueT>(
    () =>
      (defaultValue === undefined ? resolvedInactiveValue : defaultValue) as
        ActiveValueT | InactiveValueT,
  )
  const currentValue = isControlled ? value : internalValue
  const active = Object.is(currentValue, resolvedActiveValue)
  const isDisabled = disabled || loading
  const requestIdRef = useRef(0)
  const { value: motionValue, animateTo } = useMotionValue(active ? 1 : 0)
  const geometry = getSwitchGeometry(size, theme.components.Switch)
  const resolvedActiveColor = activeColor ?? theme.semantic.colorPrimary
  const inactiveColorToken = theme.components.Switch.inactiveColor
  const resolvedInactiveColor =
    inactiveColor ??
    (inactiveColorToken === '#E5E6EB' || inactiveColorToken === '#3D3D40'
      ? theme.semantic.colorFillStrong
      : inactiveColorToken)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [
      'items-center justify-center self-start',
      isDisabled ? 'opacity-tsuki-switch-disabled-opacity' : undefined,
    ],
    className,
  )

  useEffect(() => {
    animateTo(active ? 1 : 0, {
      type: 'timing',
      duration: theme.components.Switch.animationDuration,
    })
  }, [active, animateTo, theme.components.Switch.animationDuration])

  useEffect(() => {
    requestIdRef.current += 1
  }, [value, activeValue, inactiveValue, disabled, loading, beforeChange])

  useEffect(
    () => () => {
      requestIdRef.current += 1
    },
    [],
  )

  const handlePress = useCallback<
    NonNullable<SwitchProps<ActiveValueT, InactiveValueT>['onPress']>
  >(
    (event) => {
      onPress?.(event)
      if (isDisabled) return

      const nextValue = (active ? resolvedInactiveValue : resolvedActiveValue) as
        ActiveValueT | InactiveValueT
      const requestId = ++requestIdRef.current
      const commit = () => {
        if (!isControlled) setInternalValue(nextValue)
        onChange?.(nextValue)
      }

      let result: boolean | Promise<boolean> | undefined
      try {
        result = beforeChange?.(nextValue)
      } catch {
        return
      }

      if (result && typeof (result as Promise<boolean>).then === 'function') {
        void Promise.resolve(result)
          .then((allowed) => {
            if (allowed && requestIdRef.current === requestId) commit()
          })
          .catch(() => undefined)
        return
      }

      if (result !== false && requestIdRef.current === requestId) commit()
    },
    [
      active,
      beforeChange,
      isControlled,
      isDisabled,
      onChange,
      onPress,
      resolvedActiveValue,
      resolvedInactiveValue,
    ],
  )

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
      accessibilityRole: accessibilityRole ?? 'switch',
      accessibilityState: {
        ...accessibilityState,
        checked: active,
        disabled: isDisabled,
        busy: loading,
      },
    } as PressableRuntimeProps & RefAttributes<ComponentRef<typeof Pressable>>,
    createElement(SwitchTrack, {
      active,
      activeColor: resolvedActiveColor,
      inactiveColor: resolvedInactiveColor,
      classNames,
      geometry,
      loading,
      progress: motionValue,
      styles,
      thumbColor: theme.components.Switch.thumbColor,
      testID: pressableProps.testID,
    }),
  )
}

const SwitchRoot = forwardRef(SwitchComponent)
SwitchRoot.displayName = 'Switch'

export const Switch = SwitchRoot as <ActiveValueT = boolean, InactiveValueT = boolean>(
  props: SwitchProps<ActiveValueT, InactiveValueT> & RefAttributes<ComponentRef<typeof Pressable>>,
) => ReactElement
