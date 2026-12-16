import {
  createElement,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { StyleSheet, View } from 'react-native'
import type {
  AccessibilityActionEvent,
  LayoutChangeEvent,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useMotionValue } from '../motion/useMotionValue'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import {
  SLIDER_CLASS_NAMES,
  SLIDER_JUMP_DURATION,
  SLIDER_MARK_LABEL_GAP,
  sliderEase,
} from './style'
import {
  getPreviousSliderStep,
  normalizeSliderBounds,
  normalizeSliderValue,
  sliderValueAtPosition,
} from './value'
import type { SliderProps, SliderThumbState } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function isRenderableMarkLabel(label: ReactNode): boolean {
  return label !== null && label !== undefined && label !== ''
}

export const Slider = forwardRef<ComponentRef<typeof View>, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    min: minProp,
    max: maxProp,
    step: stepProp,
    disabled = false,
    readOnly = false,
    reverse = false,
    included = true,
    marks,
    color,
    trackColor,
    onChange,
    onChangeComplete,
    renderThumb,
    className,
    classNames,
    style,
    styles,
    onLayout,
    accessibilityActions,
    accessibilityState,
    accessibilityValue,
    onAccessibilityAction,
    accessible = true,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Slider
  const { min, max, step } = normalizeSliderBounds(minProp, maxProp, stepProp)
  const railHeight = positiveOr(tokens.railHeight, 4)
  const thumbSize = positiveOr(tokens.thumbSize, 22)
  const touchHeight = positiveOr(tokens.touchHeight, 36)
  const markSize = positiveOr(tokens.markSize, 8)
  const markFontSize = positiveOr(tokens.markFontSize, 12)
  const markLineHeight = positiveOr(tokens.markLineHeight, 16)
  const resolvedColor = color ?? theme.semantic.colorPrimary
  const resolvedTrackColor = trackColor ?? theme.semantic.colorFillStrong
  const isDisabled = Boolean(disabled)
  const enabled = !disabled && !readOnly
  const [internalValue, setInternalValue] = useState(() =>
    defaultValue === undefined ? min : defaultValue,
  )
  const current = normalizeSliderValue(value ?? internalValue, min, max, step)
  const [layout, setLayout] = useState({ width: 0, x: 0 })
  const [dragging, setDragging] = useState(false)
  const draggingRef = useRef(false)
  const mountedRef = useRef(true)
  const latestRef = useRef({
    current,
    enabled,
    valueProp: value,
    onChange,
    onChangeComplete,
  })
  latestRef.current = { current, enabled, valueProp: value, onChange, onChangeComplete }

  const {
    value: position,
    animateTo: animatePosition,
    cancel: cancelPositionAnimation,
  } = useMotionValue(current)
  const initialPosition = useSharedValue(current)
  const activeGesture = useSharedValue(false)
  const previousCurrentRef = useRef(current)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useLayoutEffect(() => {
    const previous = previousCurrentRef.current
    previousCurrentRef.current = current
    if (previous === current) return
    if (Math.abs(position.get() - current) < 1e-9) return
    if (draggingRef.current) {
      position.set(current)
      return
    }
    animatePosition(current, { duration: SLIDER_JUMP_DURATION, easing: sliderEase })
  }, [animatePosition, current, position])

  const handleChange = useCallback((next: number) => {
    if (!mountedRef.current) return
    const latest = latestRef.current
    if (!latest.enabled) return
    if (latest.valueProp === undefined) {
      setInternalValue(next)
    }
    latest.onChange?.(next)
  }, [])

  const handleDragStart = useCallback(() => {
    if (!mountedRef.current) return
    draggingRef.current = true
    setDragging(true)
  }, [])

  const handleFinish = useCallback(
    (next: number, changed: boolean, success: boolean) => {
      if (!mountedRef.current) return
      draggingRef.current = false
      setDragging(false)
      const latest = latestRef.current
      if (success && changed && latest.enabled) {
        latest.onChangeComplete?.(next)
      }
      if (latest.valueProp !== undefined) {
        if (Math.abs(position.get() - latest.current) > 1e-9) {
          cancelPositionAnimation()
          position.set(latest.current)
        }
      }
    },
    [cancelPositionAnimation, position],
  )

  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      const actionName = event.nativeEvent.actionName
      if (actionName !== 'increment' && actionName !== 'decrement') {
        onAccessibilityAction?.(event)
        return
      }
      const latest = latestRef.current
      if (!latest.enabled || max <= min) return
      const next = normalizeSliderValue(
        actionName === 'increment'
          ? latest.current + step
          : getPreviousSliderStep(latest.current, min, step),
        min,
        max,
        step,
      )
      if (next === latest.current) return
      handleChange(next)
      latest.onChangeComplete?.(next)
    },
    [handleChange, max, min, onAccessibilityAction, step],
  )

  const gestureEnabled = enabled && layout.width > 0 && max > min
  const gesture = useMemo(() => {
    const enabledForGesture = gestureEnabled
    const update = (x: number) => {
      'worklet'
      const next = sliderValueAtPosition(x, layout.width, layout.x, min, max, step, reverse)
      if (next !== position.get()) {
        position.set(next)
        scheduleOnRN(handleChange, next)
      }
    }
    const pan = Gesture.Pan()
      .enabled(enabledForGesture)
      .activeOffsetX([-4, 4])
      .failOffsetY([-6, 6])
      .withTestId(`${testID ?? 'slider'}-pan`)
      .onStart((event) => {
        'worklet'
        if (!enabledForGesture) return
        cancelAnimation(position)
        activeGesture.set(true)
        initialPosition.set(position.get())
        scheduleOnRN(handleDragStart)
        update(event.x)
      })
      .onUpdate((event) => {
        'worklet'
        if (!enabledForGesture) return
        update(event.x)
      })
      .onEnd((_, success) => {
        'worklet'
        if (!enabledForGesture || !activeGesture.get()) return
        activeGesture.set(false)
        scheduleOnRN(
          handleFinish,
          position.get(),
          position.get() !== initialPosition.get(),
          success,
        )
      })
      .onFinalize((_, success) => {
        'worklet'
        if (!enabledForGesture || !activeGesture.get()) return
        activeGesture.set(false)
        scheduleOnRN(
          handleFinish,
          position.get(),
          position.get() !== initialPosition.get(),
          success,
        )
      })
    const tap = Gesture.Tap()
      .enabled(enabledForGesture)
      .withTestId(`${testID ?? 'slider'}-tap`)
      .onEnd((event, success) => {
        'worklet'
        if (!enabledForGesture || !success) return
        const previous = position.get()
        update(event.x)
        scheduleOnRN(handleFinish, position.get(), previous !== position.get(), true)
      })
    return Gesture.Race(pan, tap)
  }, [
    activeGesture,
    gestureEnabled,
    handleChange,
    handleDragStart,
    handleFinish,
    initialPosition,
    layout.width,
    layout.x,
    max,
    min,
    position,
    reverse,
    step,
    testID,
  ])

  const animatedTrackStyle = useAnimatedStyle(() => {
    const span = max - min
    const fraction = span <= 0 ? 0 : Math.min(1, Math.max(0, (position.get() - min) / span))
    return { width: `${fraction * 100}%` }
  })
  const animatedThumbStyle = useAnimatedStyle(() => {
    const span = max - min
    const fraction = span <= 0 ? 0 : Math.min(1, Math.max(0, (position.get() - min) / span))
    return { left: `${(reverse ? 1 - fraction : fraction) * 100}%` }
  })

  const handleBodyLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, x } = event.nativeEvent.layout
    setLayout((previous) =>
      previous.width === width && previous.x === x ? previous : { width, x },
    )
  }, [])

  const markEntries = useMemo(() => {
    return Object.entries(marks ?? {})
      .map(([key, label]) => ({ numeric: Number(key), key, label }))
      .filter(({ numeric }) => Number.isFinite(numeric) && numeric >= min && numeric <= max)
      .sort((left, right) => left.numeric - right.numeric)
  }, [marks, max, min])
  const hasMarkLabels = markEntries.some(({ label }) => isRenderableMarkLabel(label))
  const thumbState: SliderThumbState = {
    value: current,
    dragging,
    disabled: isDisabled,
    readOnly: Boolean(readOnly),
  }

  const rootClassName = semanticClassName(classNames, 'root', SLIDER_CLASS_NAMES.root, className)
  const railClassName = semanticClassName(classNames, 'rail', SLIDER_CLASS_NAMES.rail)
  const trackClassName = semanticClassName(classNames, 'track', SLIDER_CLASS_NAMES.track)
  const thumbClassName = semanticClassName(classNames, 'thumb', SLIDER_CLASS_NAMES.thumb)
  const markClassName = semanticClassName(classNames, 'mark', SLIDER_CLASS_NAMES.mark)
  const markLabelClassName = semanticClassName(
    classNames,
    'markLabel',
    SLIDER_CLASS_NAMES.markLabel,
  )

  const railTop = (touchHeight - railHeight) / 2
  const thumbTop = (touchHeight - thumbSize) / 2
  const rootDefaultStyle: ViewStyle = {
    minHeight: touchHeight + (hasMarkLabels ? markLineHeight + SLIDER_MARK_LABEL_GAP : 0),
    justifyContent: 'center',
    paddingHorizontal: thumbSize / 2,
    paddingBottom: hasMarkLabels ? markLineHeight + SLIDER_MARK_LABEL_GAP : 0,
    opacity: isDisabled ? 0.4 : 1,
  }
  const railStyle: ViewStyle = {
    position: 'absolute',
    left: 0,
    right: 0,
    top: railTop,
    height: railHeight,
    borderRadius: railHeight / 2,
    backgroundColor: resolvedTrackColor,
    overflow: 'hidden',
  }
  const trackStyle: ViewStyle = {
    position: 'absolute',
    top: railTop,
    height: railHeight,
    borderRadius: railHeight / 2,
    backgroundColor: resolvedColor,
    ...(reverse ? { right: 0 } : { left: 0 }),
  }
  const thumbCircleStyle: ViewStyle = {
    width: '100%',
    height: '100%',
    borderRadius: thumbSize / 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.semantic.colorBorder,
    backgroundColor: theme.semantic.colorSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  }
  const markPointStyle: ViewStyle = {
    position: 'absolute',
    top: (touchHeight - markSize) / 2,
    width: markSize,
    height: markSize,
    borderRadius: markSize / 2,
    backgroundColor: theme.semantic.colorBorder,
  }
  const markLabelStyle: TextStyle = {
    color: theme.semantic.colorMuted,
    fontFamily: theme.typography.fontFamily,
    fontSize: markFontSize,
    lineHeight: markLineHeight,
    textAlign: 'center',
    includeFontPadding: false,
  }
  const defaultActions =
    enabled && max > min
      ? [{ name: 'increment' }, { name: 'decrement' }, ...(accessibilityActions ?? [])]
      : (accessibilityActions ?? [])

  const markNodes = markEntries.map(({ numeric, key, label }) => {
    const span = max - min
    const fraction = span <= 0 ? 0 : Math.min(1, Math.max(0, (numeric - min) / span))
    const left = `${(reverse ? 1 - fraction : fraction) * 100}%` as const
    return createElement(
      View,
      {
        key,
        accessible: false,
        pointerEvents: 'none',
        style: {
          position: 'absolute',
          left,
          top: 0,
          bottom: 0,
          width: 80,
          marginLeft: -40,
          alignItems: 'center',
        },
      } as ViewProps,
      createElement(View, {
        accessible: false,
        pointerEvents: 'none',
        className: markClassName,
        style: [markPointStyle, styles?.mark],
      } as ViewProps & { className?: string }),
      isRenderableMarkLabel(label)
        ? createElement(
            View,
            {
              key: 'label',
              accessible: false,
              pointerEvents: 'none',
              style: {
                position: 'absolute',
                top: touchHeight,
                width: 80,
                alignItems: 'center',
              },
            } as ViewProps,
            renderTextContent(label, {
              accessible: false,
              className: markLabelClassName,
              style: [markLabelStyle, styles?.markLabel],
            }),
          )
        : null,
    )
  })

  const bodyNode = createElement(
    View,
    {
      collapsable: false,
      accessible: false,
      testID: testID ? `${testID}-body` : undefined,
      onLayout: handleBodyLayout,
      style: { height: touchHeight, justifyContent: 'center' },
    } as ViewProps,
    createElement(View, {
      accessible: false,
      pointerEvents: 'none',
      className: railClassName,
      style: [railStyle, styles?.rail],
    } as ViewProps & { className?: string }),
    included
      ? createElement(Animated.View, {
          accessible: false,
          pointerEvents: 'none',
          className: trackClassName,
          style: [trackStyle, styles?.track, animatedTrackStyle],
        } as React.ComponentProps<typeof Animated.View> & { className?: string })
      : null,
    ...markNodes,
    createElement(
      Animated.View,
      {
        accessible: false,
        pointerEvents: 'none',
        style: [
          {
            position: 'absolute',
            top: thumbTop,
            width: thumbSize,
            height: thumbSize,
            marginLeft: -thumbSize / 2,
          },
          animatedThumbStyle,
        ],
      } as React.ComponentProps<typeof Animated.View>,
      createElement(
        View,
        {
          accessible: false,
          className: thumbClassName,
          style: [thumbCircleStyle, styles?.thumb],
        } as ViewProps & { className?: string },
        renderThumb ? renderThumb(thumbState) : null,
      ),
    ),
  )

  return createElement(
    GestureDetector,
    { gesture },
    createElement(
      View,
      {
        ...viewProps,
        ref,
        testID,
        accessible,
        accessibilityRole: 'adjustable',
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': current,
        'aria-valuetext': accessibilityValue?.text,
        'aria-disabled': isDisabled || max <= min,
        accessibilityState: {
          ...accessibilityState,
          disabled: isDisabled || max <= min,
        },
        accessibilityValue: {
          ...accessibilityValue,
          min,
          max,
          now: current,
        },
        accessibilityActions: defaultActions,
        onAccessibilityAction: handleAccessibilityAction,
        onLayout,
        className: rootClassName,
        style: [rootDefaultStyle, styles?.root, style],
      } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      bodyNode,
    ),
  )
})

Slider.displayName = 'Slider'
