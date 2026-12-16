import {
  createElement,
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentProps } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import type { LayoutChangeEvent, PressableProps, ViewProps, ViewStyle } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useMotionConfig } from '../motion/useMotionConfig'
import { createMotionSpringOnUI, scaleSpringConfig } from '../motion/animation'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type {
  FloatingBubbleAxis,
  FloatingBubbleGap,
  FloatingBubbleOffset,
  FloatingBubbleProps,
  FloatingBubbleRef,
  FloatingBubbleSide,
} from './types'

const DEFAULT_SIZE = 56
const DEFAULT_GAP = 16
const DRAG_THRESHOLD = 6
const COLLAPSE_THRESHOLD = 28
const SPRING = { damping: 22, stiffness: 260, mass: 0.8 }

interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

function validNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function resolveGap(
  gap: FloatingBubbleGap | undefined,
): Required<Exclude<FloatingBubbleGap, number>> {
  if (typeof gap === 'number') {
    const value = Math.max(0, Number.isFinite(gap) ? gap : DEFAULT_GAP)
    return { top: value, right: value, bottom: value, left: value }
  }
  const edge = (value: number | undefined) => Math.max(0, validNumber(value, DEFAULT_GAP))
  return {
    top: edge(gap?.top),
    right: edge(gap?.right),
    bottom: edge(gap?.bottom),
    left: edge(gap?.left),
  }
}

function resolveBounds(
  width: number,
  height: number,
  bubbleWidth: number,
  bubbleHeight: number,
  gap: Required<Exclude<FloatingBubbleGap, number>>,
): Bounds {
  const minX = Math.min(gap.left, Math.max(0, width))
  const minY = Math.min(gap.top, Math.max(0, height))
  return {
    minX,
    maxX: Math.max(minX, width - bubbleWidth - gap.right),
    minY,
    maxY: Math.max(minY, height - bubbleHeight - gap.bottom),
  }
}

function clamp(value: number, min: number, max: number): number {
  'worklet'
  return Math.min(max, Math.max(min, value))
}

function resolveSide(
  x: number,
  y: number,
  bounds: Bounds,
  axis: FloatingBubbleAxis,
  magnetic: FloatingBubbleProps['magnetic'],
): FloatingBubbleSide {
  'worklet'
  if (magnetic === 'x' || magnetic === undefined || (magnetic === 'none' && axis !== 'y')) {
    return x - bounds.minX <= bounds.maxX - x ? 'left' : 'right'
  }
  if (magnetic === 'y' || axis === 'y') return y - bounds.minY <= bounds.maxY - y ? 'top' : 'bottom'
  return x - bounds.minX <= bounds.maxX - x ? 'left' : 'right'
}

function useControlledCollapsed(
  value: boolean | undefined,
  initial: boolean,
  onChange?: (next: boolean) => void,
) {
  const [internal, setInternal] = useState(initial)
  const collapsed = value ?? internal
  const collapsedRef = useRef(collapsed)
  collapsedRef.current = collapsed
  const setCollapsed = useCallback(
    (next: boolean) => {
      if (collapsedRef.current === next) return
      if (value === undefined) {
        setInternal(next)
        collapsedRef.current = next
      }
      onChange?.(next)
    },
    [onChange, value],
  )
  return { collapsed, collapsedRef, setCollapsed }
}

export const FloatingBubble = forwardRef<FloatingBubbleRef, FloatingBubbleProps>(
  function FloatingBubble(
    {
      children,
      icon,
      label,
      size = DEFAULT_SIZE,
      className,
      classNames,
      style,
      styles,
      offset,
      defaultOffset,
      onOffsetChange,
      axis = 'xy',
      magnetic = 'x',
      draggable = true,
      disabled = false,
      gap,
      containerSize,
      collapsible = false,
      collapsed: collapsedProp,
      defaultCollapsed = false,
      onCollapsedChange,
      collapsedVisibleSize = 22,
      renderCollapsed,
      onPress,
      onLayout,
      accessibilityRole,
      accessibilityState,
      ...pressableProps
    },
    ref,
  ) {
    const window = useWindowDimensions()
    const width = containerSize?.width ?? window.width
    const height = containerSize?.height ?? window.height
    const normalizedSize = Math.max(0, validNumber(size, DEFAULT_SIZE))
    const bubbleSizeRef = useRef({ width: normalizedSize, height: normalizedSize })
    const [bubbleSize, setBubbleSize] = useState(bubbleSizeRef.current)
    const { collapsed, collapsedRef, setCollapsed } = useControlledCollapsed(
      collapsedProp,
      defaultCollapsed,
      onCollapsedChange,
    )
    const hasCustomChildren = children !== undefined || label !== undefined || icon !== undefined
    const assumedSize = normalizedSize
    const resolvedGap = useMemo(() => resolveGap(gap), [gap])
    const bounds = useMemo(
      () =>
        resolveBounds(
          width,
          height,
          bubbleSize.width || assumedSize,
          bubbleSize.height || assumedSize,
          resolvedGap,
        ),
      [assumedSize, bubbleSize.height, bubbleSize.width, height, resolvedGap, width],
    )
    const initial = offset ?? defaultOffset ?? { x: bounds.maxX, y: bounds.maxY }
    const initialSide: FloatingBubbleSide =
      initial.x - bounds.minX <= bounds.maxX - initial.x ? 'left' : 'right'
    const visibleSize = Math.min(width, Math.max(0, validNumber(collapsedVisibleSize, 22)))
    const initialCollapsedX =
      initialSide === 'left' ? -bubbleSize.width + visibleSize : width - visibleSize
    const x = useSharedValue(
      collapsed && collapsible
        ? initialCollapsedX
        : clamp(validNumber(initial.x, bounds.maxX), bounds.minX, bounds.maxX),
    )
    const y = useSharedValue(clamp(validNumber(initial.y, bounds.maxY), bounds.minY, bounds.maxY))
    const startX = useSharedValue(0)
    const startY = useSharedValue(0)
    const dragActive = useSharedValue(false)
    const startEdge = useSharedValue(0)
    const gestureGeneration = useSharedValue(0)
    const pendingAxes = useSharedValue(0)
    const { shouldAnimate, durationScale } = useMotionConfig()
    const springConfig = useMemo(() => scaleSpringConfig(SPRING, durationScale), [durationScale])
    const [side, setSide] = useState<FloatingBubbleSide>(initialSide)
    const sideRef = useRef<FloatingBubbleSide>(side)
    sideRef.current = side
    const lastOffsetRef = useRef(offset)
    const onOffsetChangeRef = useRef(onOffsetChange)
    onOffsetChangeRef.current = onOffsetChange
    const measuredRef = useRef({
      width,
      height,
      bubbleWidth: bubbleSize.width,
      bubbleHeight: bubbleSize.height,
    })
    const previousCollapsedPropRef = useRef(collapsedProp)
    const lastBoundsRef = useRef(bounds)

    useLayoutEffect(() => {
      const previous = lastOffsetRef.current
      const previousBounds = lastBoundsRef.current
      lastOffsetRef.current = offset
      lastBoundsRef.current = bounds
      const coordinatesChanged = Boolean(
        offset && (!previous || previous.x !== offset.x || previous.y !== offset.y),
      )
      const boundsChanged =
        previousBounds.minX !== bounds.minX ||
        previousBounds.maxX !== bounds.maxX ||
        previousBounds.minY !== bounds.minY ||
        previousBounds.maxY !== bounds.maxY
      if (offset && (coordinatesChanged || boundsChanged)) {
        cancelAnimation(x)
        cancelAnimation(y)
        const nextSide = resolveSide(offset.x, offset.y, bounds, axis, magnetic)
        const nextX =
          collapsed && collapsible
            ? nextSide === 'left'
              ? -bubbleSize.width + visibleSize
              : width - visibleSize
            : clamp(validNumber(offset.x, bounds.maxX), bounds.minX, bounds.maxX)
        x.set(nextX)
        y.set(clamp(validNumber(offset.y, bounds.maxY), bounds.minY, bounds.maxY))
        setSide(nextSide)
      }
    }, [
      axis,
      bounds,
      bubbleSize.width,
      collapsed,
      collapsible,
      magnetic,
      offset?.x,
      offset?.y,
      setSide,
      visibleSize,
      width,
      offset,
      x,
      y,
    ])

    useLayoutEffect(() => {
      const current = measuredRef.current
      if (
        current.width === width &&
        current.height === height &&
        current.bubbleWidth === bubbleSize.width &&
        current.bubbleHeight === bubbleSize.height
      )
        return
      measuredRef.current = {
        width,
        height,
        bubbleWidth: bubbleSize.width,
        bubbleHeight: bubbleSize.height,
      }
      if (offset) return
      cancelAnimation(x)
      cancelAnimation(y)
      x.set(
        collapsed && collapsible
          ? side === 'left'
            ? -bubbleSize.width + visibleSize
            : width - visibleSize
          : clamp(x.get(), bounds.minX, bounds.maxX),
      )
      y.set(clamp(y.get(), bounds.minY, bounds.maxY))
    }, [
      bounds.maxX,
      bounds.maxY,
      bounds.minX,
      bounds.minY,
      bubbleSize.height,
      bubbleSize.width,
      collapsed,
      collapsible,
      height,
      offset,
      side,
      visibleSize,
      width,
      x,
      y,
    ])

    useLayoutEffect(() => {
      const previous = previousCollapsedPropRef.current
      previousCollapsedPropRef.current = collapsedProp
      if (collapsedProp === undefined || previous === collapsedProp || !collapsible) return
      cancelAnimation(x)
      const nextX = collapsedProp
        ? sideRef.current === 'left'
          ? -bubbleSize.width + visibleSize
          : width - visibleSize
        : sideRef.current === 'left'
          ? bounds.minX
          : bounds.maxX
      x.set(createMotionSpringOnUI(nextX, springConfig, shouldAnimate))
    }, [
      bounds.maxX,
      bounds.minX,
      bubbleSize.width,
      collapsedProp,
      collapsible,
      shouldAnimate,
      springConfig,
      visibleSize,
      width,
      x,
    ])

    const finishAt = useCallback(
      (nextX: number, nextY: number, nextSide: FloatingBubbleSide, isCollapsed = false) => {
        setSide(nextSide)
        if (isCollapsed) setCollapsed(true)
        onOffsetChangeRef.current?.({ x: nextX, y: nextY }, { side: nextSide })
      },
      [setCollapsed],
    )

    const expand = useCallback(() => {
      if (!collapsible || !collapsedRef.current) return
      const nextX = sideRef.current === 'left' ? bounds.minX : bounds.maxX
      const nextY = clamp(y.get(), bounds.minY, bounds.maxY)
      cancelAnimation(x)
      cancelAnimation(y)
      x.set(createMotionSpringOnUI(nextX, springConfig, shouldAnimate))
      y.set(createMotionSpringOnUI(nextY, springConfig, shouldAnimate))
      setCollapsed(false)
    }, [
      bounds.maxX,
      bounds.maxY,
      bounds.minX,
      bounds.minY,
      collapsible,
      collapsedRef,
      setCollapsed,
      shouldAnimate,
      springConfig,
      x,
      y,
    ])

    const collapse = useCallback(() => {
      if (!collapsible) return
      const nextSide = sideRef.current === 'left' ? 'left' : 'right'
      const nextX = nextSide === 'left' ? -bubbleSize.width + visibleSize : width - visibleSize
      const nextY = clamp(y.get(), bounds.minY, bounds.maxY)
      cancelAnimation(x)
      cancelAnimation(y)
      x.set(createMotionSpringOnUI(nextX, springConfig, shouldAnimate))
      y.set(createMotionSpringOnUI(nextY, springConfig, shouldAnimate))
      setSide(nextSide)
      setCollapsed(true)
      onOffsetChangeRef.current?.({ x: nextX, y: nextY }, { side: nextSide })
    }, [
      bounds.maxY,
      bounds.minY,
      bubbleSize.width,
      collapsible,
      setCollapsed,
      shouldAnimate,
      springConfig,
      visibleSize,
      width,
      x,
      y,
    ])

    const setOffset = useCallback(
      (next: FloatingBubbleOffset, options?: { animated?: boolean }) => {
        const nextX = clamp(validNumber(next.x, bounds.maxX), bounds.minX, bounds.maxX)
        const nextY = clamp(validNumber(next.y, bounds.maxY), bounds.minY, bounds.maxY)
        cancelAnimation(x)
        cancelAnimation(y)
        const animated = options?.animated ?? true
        x.set(createMotionSpringOnUI(nextX, springConfig, animated && shouldAnimate))
        y.set(createMotionSpringOnUI(nextY, springConfig, animated && shouldAnimate))
        const nextSide = resolveSide(nextX, nextY, bounds, axis, magnetic)
        setSide(nextSide)
        setCollapsed(false)
        onOffsetChangeRef.current?.({ x: nextX, y: nextY }, { side: nextSide })
      },
      [axis, bounds, magnetic, setCollapsed, shouldAnimate, springConfig, x, y],
    )

    useImperativeHandle(ref, () => ({ setOffset, collapse, expand }), [collapse, expand, setOffset])

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: x.get() }, { translateY: y.get() }],
    }))
    const handleLayout = useCallback(
      (event: LayoutChangeEvent) => {
        const { width: nextWidth, height: nextHeight } = event.nativeEvent.layout
        if (
          Number.isFinite(nextWidth) &&
          Number.isFinite(nextHeight) &&
          (bubbleSizeRef.current.width !== nextWidth || bubbleSizeRef.current.height !== nextHeight)
        ) {
          bubbleSizeRef.current = { width: nextWidth, height: nextHeight }
          setBubbleSize(bubbleSizeRef.current)
        }
        onLayout?.(event)
      },
      [onLayout],
    )

    const handlePress = useCallback<NonNullable<PressableProps['onPress']>>(
      (event) => {
        if (collapsible && collapsedRef.current) {
          expand()
          return
        }
        onPress?.(event)
      },
      [collapsedRef, collapsible, expand, onPress],
    )

    const gesture = useMemo(() => {
      const isCollapsedAtRender = collapsed
      const pan = Gesture.Pan()
        .enabled(draggable && !disabled && axis !== 'lock')
        .minDistance(DRAG_THRESHOLD)
      return pan
        .onStart(() => {
          'worklet'
          cancelAnimation(x)
          cancelAnimation(y)
          gestureGeneration.set(gestureGeneration.get() + 1)
          const edgeSide = isCollapsedAtRender ? (side === 'left' ? -1 : 1) : 0
          startX.set(isCollapsedAtRender ? (edgeSide === -1 ? bounds.minX : bounds.maxX) : x.get())
          startY.set(clamp(y.get(), bounds.minY, bounds.maxY))
          startEdge.set(
            isCollapsedAtRender
              ? 0
              : Math.abs(x.get() - bounds.minX) <= 16
                ? -1
                : Math.abs(x.get() - bounds.maxX) <= 16
                  ? 1
                  : 0,
          )
          dragActive.set(true)
          if (isCollapsedAtRender) scheduleOnRN(expand)
        })
        .onUpdate((event) => {
          'worklet'
          if (!dragActive.get() || axis === 'lock' || !draggable || disabled) return
          const moveX = axis === 'xy' || axis === 'x'
          const moveY = axis === 'xy' || axis === 'y'
          const allowCollapseTravel = collapsible && magnetic === 'x' && startEdge.get() !== 0
          const lowX = allowCollapseTravel ? bounds.minX - COLLAPSE_THRESHOLD * 2 : bounds.minX
          const highX = allowCollapseTravel ? bounds.maxX + COLLAPSE_THRESHOLD * 2 : bounds.maxX
          x.set(moveX ? clamp(startX.get() + event.translationX, lowX, highX) : startX.get())
          y.set(
            moveY
              ? clamp(startY.get() + event.translationY, bounds.minY, bounds.maxY)
              : startY.get(),
          )
        })
        .onEnd(() => {
          'worklet'
          if (!dragActive.get()) return
          let targetX = clamp(x.get(), bounds.minX, bounds.maxX)
          let targetY = clamp(y.get(), bounds.minY, bounds.maxY)
          let nextSide = resolveSide(targetX, targetY, bounds, axis, magnetic)
          if (magnetic === 'x') targetX = nextSide === 'left' ? bounds.minX : bounds.maxX
          else if (magnetic === 'y') targetY = nextSide === 'top' ? bounds.minY : bounds.maxY
          const collapseLeft =
            collapsible &&
            magnetic === 'x' &&
            startEdge.get() === -1 &&
            x.get() < bounds.minX - COLLAPSE_THRESHOLD
          const collapseRight =
            collapsible &&
            magnetic === 'x' &&
            startEdge.get() === 1 &&
            x.get() > bounds.maxX + COLLAPSE_THRESHOLD
          const didCollapse = collapseLeft || collapseRight
          if (didCollapse) {
            nextSide = collapseLeft ? 'left' : 'right'
            targetX = collapseLeft ? -bubbleSize.width + visibleSize : width - visibleSize
          }
          const generation = gestureGeneration.get()
          pendingAxes.set(2)
          const completeAxis = (finished?: boolean) => {
            'worklet'
            if (finished === false || gestureGeneration.get() !== generation) return
            pendingAxes.set(pendingAxes.get() - 1)
            if (pendingAxes.get() === 0)
              scheduleOnRN(finishAt, targetX, targetY, nextSide, didCollapse)
          }
          x.set(createMotionSpringOnUI(targetX, springConfig, shouldAnimate, completeAxis))
          y.set(createMotionSpringOnUI(targetY, springConfig, shouldAnimate, completeAxis))
          dragActive.set(false)
        })
        .onFinalize(() => {
          'worklet'
          dragActive.set(false)
        })
      const tap = Gesture.Tap().enabled(!disabled)
      return Gesture.Exclusive(pan, tap)
    }, [
      axis,
      bounds,
      bubbleSize.width,
      collapsed,
      collapsible,
      disabled,
      draggable,
      dragActive,
      expand,
      finishAt,
      gestureGeneration,
      magnetic,
      pendingAxes,
      side,
      shouldAnimate,
      springConfig,
      startEdge,
      startX,
      startY,
      visibleSize,
      width,
      x,
      y,
    ])

    const rootClassName = semanticClassName(
      classNames,
      'root',
      'items-center justify-center rounded-full bg-tsuki-primary shadow-sm elevation-2',
      className,
    )
    const content =
      renderCollapsed && collapsed
        ? renderCollapsed({ side })
        : children !== undefined
          ? renderTextContent(children, { className: 'text-tsuki-primary-foreground' })
          : icon !== undefined || label !== undefined
            ? createElement(
                View,
                {
                  className: semanticClassName(classNames, 'content'),
                  style: styles?.content,
                } as ViewProps & { className?: string },
                icon == null
                  ? null
                  : createElement(
                      View,
                      {
                        className: semanticClassName(classNames, 'icon'),
                        style: styles?.icon,
                      } as ViewProps & { className?: string },
                      renderTextContent(icon, { className: 'text-tsuki-primary-foreground' }),
                    ),
                label == null
                  ? null
                  : renderTextContent(label, {
                      className: semanticClassName(
                        classNames,
                        'label',
                        'text-tsuki-primary-foreground',
                      ),
                      style: styles?.label,
                    }),
              )
            : null
    const bubbleDefaultStyle: ViewStyle = {
      position: 'absolute',
      left: 0,
      top: 0,
      minWidth: normalizedSize,
      minHeight: normalizedSize,
      ...(label !== undefined
        ? { paddingHorizontal: 14 }
        : { width: normalizedSize, height: normalizedSize }),
    }
    const collapsedDefaultStyle: ViewStyle = collapsed
      ? {
          overflow: 'hidden',
          ...(side === 'left'
            ? { borderTopRightRadius: 14, borderBottomRightRadius: 14 }
            : { borderTopLeftRadius: 14, borderBottomLeftRadius: 14 }),
        }
      : {}

    return createElement(
      View,
      { pointerEvents: 'box-none', style: StyleSheet.absoluteFill },
      createElement(
        GestureDetector,
        { gesture },
        createElement(
          Animated.View,
          {
            className: rootClassName,
            onLayout: handleLayout,
            style: [bubbleDefaultStyle, animatedStyle, collapsedDefaultStyle, styles?.root, style],
          } as ComponentProps<typeof Animated.View> & { className?: string },
          createElement(
            Pressable,
            {
              ...pressableProps,
              disabled,
              onPress: handlePress,
              accessibilityRole: accessibilityRole ?? 'button',
              accessibilityState: {
                ...accessibilityState,
                disabled: disabled || accessibilityState?.disabled,
                expanded: collapsible ? !collapsed : undefined,
              },
              style: {
                minWidth: normalizedSize,
                minHeight: normalizedSize,
                alignItems: 'center',
                justifyContent: 'center',
                ...(hasCustomChildren ? {} : { width: '100%', height: '100%' }),
              },
            } as PressableProps,
            children !== undefined || (renderCollapsed && collapsed)
              ? createElement(
                  View,
                  {
                    pointerEvents: 'none',
                    className: semanticClassName(classNames, 'content'),
                    style: styles?.content,
                  } as ViewProps & { className?: string },
                  content,
                )
              : content,
          ),
        ),
      ),
    )
  },
)

FloatingBubble.displayName = 'FloatingBubble'
