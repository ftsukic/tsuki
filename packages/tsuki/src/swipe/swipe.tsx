import {
  Children,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentProps, ComponentPropsWithRef, ReactElement } from 'react'
import { View } from 'react-native'
import type { LayoutChangeEvent, ViewProps } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useMotionConfig } from '../motion/useMotionConfig'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { SwipeItem } from './swipe-item'
import {
  getSwipeIndicatorsStyle,
  normalizeSwipeDuration,
  SWIPE_CLASS_NAMES,
  SWIPE_DEFAULT_HEIGHT,
  SWIPE_LOCK_DISTANCE,
  SWIPE_VELOCITY_THRESHOLD,
} from './style'
import type { SwipeProps, SwipeRef, SwipeStyles, SwipeToOptions } from './types'

type SwipeItemElement = ReactElement<ComponentPropsWithRef<typeof SwipeItem>>

function isSwipeItem(value: unknown): value is SwipeItemElement {
  return isValidElement(value) && value.type === SwipeItem
}

function clamp(value: number, min: number, max: number) {
  'worklet'
  return Math.min(max, Math.max(min, value))
}

function normalizeIndex(index: number, count: number) {
  return count > 0 ? ((index % count) + count) % count : 0
}

function resolveSwipeIndex(index: number, count: number, loop: boolean) {
  if (count <= 0) return 0
  const normalized = Math.trunc(index)
  return loop ? normalizeIndex(normalized, count) : clamp(normalized, 0, count - 1)
}

function getLazyIndices(index: number, count: number, loop: boolean) {
  const result = new Set<number>()
  if (count <= 0) return result
  const add = (candidate: number) => {
    result.add(loop ? normalizeIndex(candidate, count) : clamp(Math.trunc(candidate), 0, count - 1))
  }
  add(index)
  if (count > 1) {
    add(index - 1)
    add(index + 1)
  }
  return result
}

function swipeEase(value: number) {
  'worklet'
  return value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

interface SwipeItemSlotProps {
  item: SwipeItemElement
  active: boolean
  itemClassName: string
  itemStyle: SwipeStyles['item']
  index: number
  count: number
  loop: boolean
  vertical: boolean
  lazyRender: boolean
  rendered: boolean
  offsetValue: SharedValue<number>
  sizeValue: SharedValue<number>
}

function SwipeItemSlot({
  item,
  active,
  itemClassName,
  itemStyle,
  index,
  count,
  loop,
  vertical,
  lazyRender,
  rendered,
  offsetValue,
  sizeValue,
}: SwipeItemSlotProps) {
  const { ref, children, style: childStyle, className: childClassName, ...viewProps } = item.props
  const animatedItemStyle = useAnimatedStyle(() => {
    const size = sizeValue.get()
    const minOffset = size - size * count
    let itemOffset = 0
    if (loop && index === 0 && offsetValue.get() < minOffset) itemOffset = size * count
    if (loop && index === count - 1 && offsetValue.get() > 0) itemOffset = -size * count
    return vertical
      ? {
          width: '100%',
          height: size,
          transform: [{ translateY: itemOffset }],
        }
      : {
          width: size,
          height: '100%',
          transform: [{ translateX: itemOffset }],
        }
  })
  const className = cn(itemClassName, childClassName as string | undefined)

  return createElement(
    Animated.View,
    {
      ...viewProps,
      ref,
      pointerEvents: active ? viewProps.pointerEvents : 'none',
      accessibilityElementsHidden: active ? viewProps.accessibilityElementsHidden : true,
      importantForAccessibility: active
        ? viewProps.importantForAccessibility
        : 'no-hide-descendants',
      className,
      style: [itemStyle, childStyle, animatedItemStyle],
    } as ComponentProps<typeof Animated.View> & { className?: string },
    !lazyRender || rendered ? renderTextContent(children) : null,
  )
}

const SwipeComponent = forwardRef<SwipeRef, SwipeProps>(function Swipe(
  {
    children,
    vertical = false,
    width,
    height,
    initialSwipe = 0,
    loop = true,
    autoplay = 0,
    duration,
    touchable = true,
    lazyRender = false,
    showIndicators = true,
    indicatorColor,
    renderIndicator,
    onChange,
    className,
    classNames,
    style,
    styles,
    onLayout: userOnLayout,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Swipe
  const { shouldAnimate, durationScale } = useMotionConfig()
  const items = useMemo(() => Children.toArray(children).filter(isSwipeItem), [children])
  const count = items.length
  const resolvedLoop = loop && count > 1
  const initialActive = resolveSwipeIndex(initialSwipe, count, resolvedLoop)
  const resolvedWidth =
    typeof width === 'number' && Number.isFinite(width) && width > 0 ? width : undefined
  const resolvedHeight =
    typeof height === 'number' && Number.isFinite(height) && height > 0 ? height : undefined
  const tokenDuration = nonNegativeOr(tokens.duration, 300)
  const baseDuration = normalizeSwipeDuration(duration, tokenDuration)
  const resolvedDuration = shouldAnimate ? baseDuration * durationScale : 0
  const indicatorSize = positiveOr(tokens.indicatorSize, 6)
  const indicatorActiveWidth = positiveOr(tokens.indicatorActiveWidth, 16)
  const indicatorGap = nonNegativeOr(tokens.indicatorGap, 6)
  const indicatorOffset = nonNegativeOr(tokens.indicatorOffset, 10)
  const activeIndicatorColor = indicatorColor ?? theme.semantic.colorPrimary

  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const extent = vertical
    ? (resolvedHeight ?? (viewport.height > 0 ? viewport.height : SWIPE_DEFAULT_HEIGHT))
    : (resolvedWidth ?? viewport.width)
  const rootHeight =
    resolvedHeight ?? (viewport.height > 0 ? viewport.height : SWIPE_DEFAULT_HEIGHT)

  const activeValue = useSharedValue(initialActive)
  const offsetValue = useSharedValue(0)
  const sizeValue = useSharedValue(extent > 0 && Number.isFinite(extent) ? extent : 0)
  const swipingValue = useSharedValue(false)
  const touchStartOffsetValue = useSharedValue(0)
  const activeIndexRef = useRef(initialActive)
  const [activeIndex, setActiveIndex] = useState(initialActive)
  const [renderedIndices, setRenderedIndices] = useState(() =>
    getLazyIndices(initialActive, count, resolvedLoop),
  )
  const [, setSizeTick] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const moveRef = useRef<
    (options?: { pace?: number; emitChange?: boolean; immediate?: boolean }) => void
  >(() => {})
  const scheduleAutoplayRef = useRef<() => void>(() => {})

  const clearAutoplay = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current)
    timerRef.current = null
  }, [])

  const publishActive = useCallback(
    (active: number, emitChange: boolean) => {
      const logical = resolveSwipeIndex(active, count, resolvedLoop)
      const changed = logical !== activeIndexRef.current
      activeIndexRef.current = logical
      setActiveIndex(logical)
      setRenderedIndices(getLazyIndices(logical, count, resolvedLoop))
      if (emitChange && changed) onChangeRef.current?.(logical)
    },
    [count, resolvedLoop],
  )

  const getTargetOffset = useCallback(
    (targetActive: number, size: number, extraOffset = 0) => {
      const target = extraOffset - targetActive * size
      if (resolvedLoop) return target
      const minOffset = size - size * count
      return clamp(target, minOffset, 0)
    },
    [count, resolvedLoop],
  )

  const correctPosition = useCallback(() => {
    if (!resolvedLoop || count === 0) return
    const active = activeValue.get()
    const size = sizeValue.get()
    if (active <= -1) {
      activeValue.set(count - 1)
      offsetValue.set(-(count - 1) * size)
    } else if (active >= count) {
      activeValue.set(0)
      offsetValue.set(0)
    }
  }, [activeValue, count, offsetValue, resolvedLoop, sizeValue])

  const move = useCallback(
    ({
      pace = 0,
      offset = 0,
      emitChange = false,
      immediate = false,
    }: {
      pace?: number
      offset?: number
      emitChange?: boolean
      immediate?: boolean
    } = {}) => {
      if (count <= 0) return
      if (count === 1) {
        activeValue.set(0)
        offsetValue.set(0)
        return
      }
      const current = activeValue.get()
      const targetActive = pace
        ? resolvedLoop
          ? clamp(current + pace, -1, count)
          : clamp(current + pace, 0, count - 1)
        : current
      const size = sizeValue.get()
      const targetOffset = getTargetOffset(targetActive, size, offset)
      activeValue.set(targetActive)
      publishActive(targetActive, emitChange)

      const finish = (finished?: boolean) => {
        'worklet'
        if (!finished || !resolvedLoop) return
        if (activeValue.get() <= -1) {
          activeValue.set(count - 1)
          offsetValue.set(-(count - 1) * sizeValue.get())
        } else if (activeValue.get() >= count) {
          activeValue.set(0)
          offsetValue.set(0)
        }
      }

      if (immediate || resolvedDuration <= 0) {
        offsetValue.set(targetOffset)
        finish(true)
        return
      }
      offsetValue.set(
        withTiming(
          targetOffset,
          {
            duration: resolvedDuration,
            easing: swipeEase,
          },
          finish,
        ),
      )
    },
    [
      activeValue,
      count,
      getTargetOffset,
      offsetValue,
      publishActive,
      resolvedDuration,
      resolvedLoop,
      sizeValue,
    ],
  )
  moveRef.current = move

  const scheduleAutoplay = useCallback(() => {
    clearAutoplay()
    if (typeof autoplay !== 'number' || !Number.isFinite(autoplay) || autoplay <= 0 || count <= 1) {
      return
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      moveRef.current({ pace: 1, emitChange: true })
      scheduleAutoplayRef.current()
    }, autoplay)
  }, [autoplay, clearAutoplay, count])
  scheduleAutoplayRef.current = scheduleAutoplay

  const prev = useCallback(() => {
    clearAutoplay()
    correctPosition()
    move({ pace: -1, emitChange: true })
    scheduleAutoplayRef.current()
  }, [clearAutoplay, correctPosition, move])

  const next = useCallback(() => {
    clearAutoplay()
    correctPosition()
    move({ pace: 1, emitChange: true })
    scheduleAutoplayRef.current()
  }, [clearAutoplay, correctPosition, move])

  const swipeTo = useCallback(
    (index: number, options?: SwipeToOptions) => {
      clearAutoplay()
      correctPosition()
      const target = resolveSwipeIndex(index, count, resolvedLoop)
      move({
        pace: target - activeValue.get(),
        emitChange: options?.emitChange ?? true,
        immediate: options?.immediate,
      })
      scheduleAutoplayRef.current()
    },
    [activeValue, clearAutoplay, count, correctPosition, move, resolvedLoop],
  )

  useImperativeHandle(ref, () => ({ prev, next, swipeTo }), [next, prev, swipeTo])

  useEffect(() => {
    if (!Number.isFinite(extent) || extent <= 0) return
    if (sizeValue.get() === extent) return
    sizeValue.set(extent)
    const current = resolveSwipeIndex(activeIndexRef.current, count, resolvedLoop)
    activeIndexRef.current = current
    activeValue.set(current)
    offsetValue.set(getTargetOffset(current, extent))
    setSizeTick((tick) => tick + 1)
  }, [activeValue, count, extent, getTargetOffset, offsetValue, resolvedLoop, sizeValue])

  useEffect(() => {
    const normalized = resolveSwipeIndex(activeIndexRef.current, count, resolvedLoop)
    activeIndexRef.current = normalized
    activeValue.set(normalized)
    const size = sizeValue.get()
    offsetValue.set(getTargetOffset(normalized, size))
    setActiveIndex(normalized)
    setRenderedIndices(getLazyIndices(normalized, count, resolvedLoop))
  }, [activeValue, count, getTargetOffset, offsetValue, resolvedLoop, sizeValue])

  useEffect(() => {
    scheduleAutoplay()
    return clearAutoplay
  }, [clearAutoplay, scheduleAutoplay])

  const handleGestureSettle = useCallback(
    (pace: number) => {
      move({ pace, emitChange: true })
      scheduleAutoplayRef.current()
    },
    [move],
  )
  const handleGestureCancel = useCallback(() => {
    move({ pace: 0, emitChange: false })
    scheduleAutoplayRef.current()
  }, [move])

  const gestureEnabled = touchable && count > 1 && Boolean(extent)
  const gesture = useMemo(() => {
    const enabled = gestureEnabled
    const pan = Gesture.Pan().enabled(enabled).maxPointers(1)
    const directional = vertical
      ? pan
          .activeOffsetY([-SWIPE_LOCK_DISTANCE, SWIPE_LOCK_DISTANCE])
          .failOffsetX([-SWIPE_LOCK_DISTANCE, SWIPE_LOCK_DISTANCE])
      : pan
          .activeOffsetX([-SWIPE_LOCK_DISTANCE, SWIPE_LOCK_DISTANCE])
          .failOffsetY([-SWIPE_LOCK_DISTANCE, SWIPE_LOCK_DISTANCE])
    if (testID) directional.withTestId(`${testID}-gesture`)

    return directional
      .onStart(() => {
        'worklet'
        if (!enabled) return
        cancelAnimation(offsetValue)
        swipingValue.set(true)
        touchStartOffsetValue.set(offsetValue.get())
        scheduleOnRN(clearAutoplay)
      })
      .onUpdate((event) => {
        'worklet'
        if (!enabled || !swipingValue.get()) return
        const delta = vertical ? event.translationY : event.translationX
        const nextOffset = touchStartOffsetValue.get() + delta
        const size = sizeValue.get()
        const minOffset = size - size * count
        offsetValue.set(resolvedLoop ? nextOffset : clamp(nextOffset, minOffset, 0))
      })
      .onEnd((event, success) => {
        'worklet'
        if (!enabled || !swipingValue.get()) return
        swipingValue.set(false)
        const delta = vertical ? event.translationY : event.translationX
        const velocity = vertical ? event.velocityY : event.velocityX
        const size = sizeValue.get()
        const shouldSwipe =
          success && (Math.abs(velocity) > SWIPE_VELOCITY_THRESHOLD || Math.abs(delta) > size / 2)
        let pace = 0
        if (shouldSwipe && size > 0) {
          if (resolvedLoop) pace = delta > 0 ? -1 : 1
          else pace = -Math[delta > 0 ? 'ceil' : 'floor'](delta / size)
        }
        scheduleOnRN(handleGestureSettle, pace)
      })
      .onFinalize(() => {
        'worklet'
        if (!enabled || !swipingValue.get()) return
        swipingValue.set(false)
        scheduleOnRN(handleGestureCancel)
      })
  }, [
    clearAutoplay,
    count,
    gestureEnabled,
    handleGestureCancel,
    handleGestureSettle,
    offsetValue,
    resolvedLoop,
    sizeValue,
    swipingValue,
    testID,
    touchStartOffsetValue,
    vertical,
  ])

  const trackAnimatedStyle = useAnimatedStyle(() =>
    vertical
      ? {
          height: sizeValue.get() * count,
          width: '100%',
          transform: [{ translateY: offsetValue.get() }],
        }
      : {
          width: sizeValue.get() * count,
          height: '100%',
          transform: [{ translateX: offsetValue.get() }],
        },
  )

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width: nextWidth, height: nextHeight } = event.nativeEvent.layout
      setViewport((current) =>
        current.width === nextWidth && current.height === nextHeight
          ? current
          : { width: nextWidth, height: nextHeight },
      )
      userOnLayout?.(event)
    },
    [userOnLayout],
  )

  const rootClassName = semanticClassName(classNames, 'root', SWIPE_CLASS_NAMES.root, className)
  const trackClassName = semanticClassName(classNames, 'track', SWIPE_CLASS_NAMES.track)
  const itemClassName = semanticClassName(classNames, 'item', SWIPE_CLASS_NAMES.item)
  const indicatorsClassName = semanticClassName(
    classNames,
    'indicators',
    SWIPE_CLASS_NAMES.indicators,
  )
  const indicatorClassName = semanticClassName(classNames, 'indicator', SWIPE_CLASS_NAMES.indicator)
  const activeIndicatorClassName = semanticClassName(
    classNames,
    'activeIndicator',
    SWIPE_CLASS_NAMES.activeIndicator,
  )

  const renderedItems = items.map((item, index) => (
    <SwipeItemSlot
      key={item.key ?? index}
      item={item}
      active={index === activeIndex}
      itemClassName={itemClassName}
      itemStyle={styles?.item}
      index={index}
      count={count}
      loop={resolvedLoop}
      vertical={vertical}
      lazyRender={lazyRender}
      rendered={renderedIndices.has(index)}
      offsetValue={offsetValue}
      sizeValue={sizeValue}
    />
  ))
  const track = createElement(
    Animated.View,
    {
      className: trackClassName,
      style: [
        {
          flexDirection: vertical ? 'column' : 'row',
          ...(vertical ? { width: '100%' } : { height: '100%' }),
        },
        styles?.track,
        trackAnimatedStyle,
      ],
      testID: testID ? `${testID}-track` : undefined,
    } as ComponentProps<typeof Animated.View> & { className?: string },
    renderedItems,
  )
  const content = touchable ? <GestureDetector gesture={gesture}>{track}</GestureDetector> : track
  const indicators =
    showIndicators && count > 1
      ? renderIndicator
        ? renderTextContent(renderIndicator({ activeIndex, total: count }))
        : createElement(
            View,
            {
              className: indicatorsClassName,
              pointerEvents: 'none',
              style: [
                getSwipeIndicatorsStyle(vertical, indicatorGap, indicatorOffset),
                styles?.indicators,
              ],
            } as ViewProps & { className?: string },
            ...Array.from({ length: count }, (_, index) => {
              const isActive = index === activeIndex
              const baseStyle = isActive
                ? {
                    width: indicatorActiveWidth,
                    height: indicatorSize,
                    borderRadius: indicatorSize / 2,
                    backgroundColor: activeIndicatorColor,
                    opacity: 1,
                  }
                : {
                    width: indicatorSize,
                    height: indicatorSize,
                    borderRadius: indicatorSize / 2,
                    backgroundColor: activeIndicatorColor,
                    opacity: 0.3,
                  }
              return createElement(View, {
                key: index,
                className: cn(indicatorClassName, isActive ? activeIndicatorClassName : undefined),
                style: [
                  baseStyle,
                  styles?.indicator,
                  isActive ? styles?.activeIndicator : undefined,
                ],
              } as ViewProps & { className?: string })
            }),
          )
      : null

  return createElement(
    View,
    {
      ...viewProps,
      testID,
      onLayout: handleLayout,
      className: rootClassName,
      style: [
        {
          position: 'relative',
          overflow: 'hidden',
          ...(resolvedWidth !== undefined ? { width: resolvedWidth } : undefined),
          height: rootHeight,
        },
        styles?.root,
        style,
      ],
    } as ViewProps & { className?: string },
    content,
    indicators,
  )
})

SwipeComponent.displayName = 'Swipe'

export const Swipe = Object.assign(SwipeComponent, { Item: SwipeItem })
