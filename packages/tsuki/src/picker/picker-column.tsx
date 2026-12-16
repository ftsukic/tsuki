import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Platform, View } from 'react-native'
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView as NativeScrollView,
  ScrollViewProps,
} from 'react-native'
import { Pressable, ScrollView } from 'react-native-gesture-handler'
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import type { ScrollEvent } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useMotionConfig } from '../motion/useMotionConfig'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type { PickerClassNames, PickerOption, PickerStyles } from './types'

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView)

function classNameProps(className: string) {
  return { className } as Record<string, string>
}

interface PickerColumnProps {
  index: number
  options: readonly PickerOption[]
  selectedIndex: number
  itemHeight: number
  visibleItemCount: number
  classNames?: PickerClassNames
  styles?: PickerStyles
  scrollViewProps?: ScrollViewProps
  onSelect: (index: number) => void
}

interface PickerOptionRowProps {
  index: number
  columnIndex: number
  option: PickerOption
  selected: boolean
  selectedIndex: number
  itemHeight: number
  scrollY: { value: number }
  shouldAnimate: boolean
  styles?: PickerStyles
  onSelect: (index: number) => void
  baseClassName: string
  selectedClassName: string
  disabledClassName: string
  labelClassName: string
  selectedLabelClassName: string
}

const PickerOptionRow = memo(function PickerOptionRow({
  index,
  columnIndex,
  option,
  selected,
  selectedIndex,
  itemHeight,
  scrollY,
  shouldAnimate,
  styles,
  onSelect,
  baseClassName,
  selectedClassName,
  disabledClassName,
  labelClassName,
  selectedLabelClassName,
}: PickerOptionRowProps) {
  const disabled = Boolean(option.disabled)
  const animatedStyle = useAnimatedStyle(() => {
    const distance = shouldAnimate
      ? Math.abs(index * itemHeight - scrollY.value) / itemHeight
      : Math.abs(index - selectedIndex)
    const opacity = interpolate(distance, [0, 1, 2, 3], [1, 0.72, 0.48, 0.24], Extrapolation.CLAMP)
    const scale = interpolate(distance, [0, 1, 2], [1, 0.94, 0.88], Extrapolation.CLAMP)
    return {
      opacity: opacity * (disabled ? 0.4 : 1),
      transform: [{ scale }],
    }
  }, [disabled, index, itemHeight, selectedIndex, shouldAnimate])

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => onSelect(index)}
      style={{ height: itemHeight }}
      testID={`picker-item-${columnIndex}-${index}`}
    >
      <Animated.View
        {...classNameProps(
          [baseClassName, selected ? selectedClassName : '', disabled ? disabledClassName : '']
            .filter(Boolean)
            .join(' '),
        )}
        style={[
          { flex: 1, alignItems: 'center', justifyContent: 'center' },
          animatedStyle,
          styles?.option,
          selected ? styles?.selectedOption : undefined,
          disabled ? styles?.disabledOption : undefined,
        ]}
        testID={`picker-option-${columnIndex}-${index}`}
      >
        {renderTextContent(option.label ?? option.text ?? option.value, {
          className: [labelClassName, selected ? selectedLabelClassName : '']
            .filter(Boolean)
            .join(' '),
          style: [styles?.optionLabel, selected ? styles?.selectedOptionLabel : undefined],
          numberOfLines: 1,
        })}
      </Animated.View>
    </Pressable>
  )
})

export const PickerColumn = memo(function PickerColumn({
  index,
  options,
  selectedIndex,
  itemHeight,
  visibleItemCount,
  classNames,
  styles,
  scrollViewProps,
  onSelect,
}: PickerColumnProps) {
  const scrollRef = useRef<NativeScrollView>(null)
  const sidePadding = (visibleItemCount - 1) / 2
  const overscan = Math.ceil(visibleItemCount / 2) + 8
  const windowed = options.length > visibleItemCount + 10
  const getWindow = useCallback(
    (center: number) => ({
      start: windowed ? Math.max(0, center - overscan) : 0,
      end: windowed ? Math.min(options.length, center + overscan + 1) : options.length,
    }),
    [options.length, overscan, windowed],
  )
  const [window, setWindow] = useState(() => getWindow(selectedIndex))
  const windowRef = useRef(window)
  windowRef.current = window
  const { shouldAnimate } = useMotionConfig()
  const scrollY = useSharedValue(Platform.OS === 'ios' ? selectedIndex * itemHeight : 0)
  const lastWindowCenter = useSharedValue(selectedIndex)
  const isDraggingRef = useRef(false)
  const hasUserStartedDraggingRef = useRef(false)
  const isMomentumRef = useRef(false)
  const isProgrammaticScrollRef = useRef(false)
  const dragFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const idleSettleRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initialPositionFrameRef = useRef<number | null>(null)
  const didInitialLayoutScrollRef = useRef(false)
  const didInitialSyncEffectRef = useRef(false)
  const didReceiveInitialLayoutRef = useRef(false)
  const didReceiveInitialContentSizeRef = useRef(false)
  const nativeScrollYRef = useRef(0)
  const pendingTargetRef = useRef<number | null>(null)
  const commitScrollRef = useRef<((offsetY: number) => void) | undefined>(undefined)

  const updateWindow = useCallback(
    (center: number) => {
      const nextWindow = getWindow(center)
      if (
        nextWindow.start !== windowRef.current.start ||
        nextWindow.end !== windowRef.current.end
      ) {
        windowRef.current = nextWindow
        setWindow(nextWindow)
      }
    },
    [getWindow],
  )

  const forwardScroll = useCallback(
    (event: ScrollEvent) => {
      scrollViewProps?.onScroll?.({
        nativeEvent: event,
      } as unknown as NativeSyntheticEvent<NativeScrollEvent>)
    },
    [scrollViewProps],
  )
  const hasOnScroll = Boolean(scrollViewProps?.onScroll)
  const clearIdleSettle = useCallback(() => {
    if (idleSettleRef.current) clearTimeout(idleSettleRef.current)
    idleSettleRef.current = null
  }, [])

  const handleNativeScroll = useCallback(
    (offsetY: number) => {
      nativeScrollYRef.current = offsetY
      clearIdleSettle()
      if (isProgrammaticScrollRef.current || isMomentumRef.current) return
      idleSettleRef.current = setTimeout(() => {
        idleSettleRef.current = null
        if (isProgrammaticScrollRef.current || isMomentumRef.current) return
        const nearestIndex = Math.round(offsetY / itemHeight)
        const isOffGrid = Math.abs(offsetY - nearestIndex * itemHeight) >= 1
        if (isOffGrid || options[nearestIndex]?.disabled) commitScrollRef.current?.(offsetY)
      }, 160)
    },
    [clearIdleSettle, itemHeight, options],
  )

  const animatedScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const nextY = event.contentOffset.y
      scrollY.value = nextY
      const center = Math.round(nextY / itemHeight)
      scheduleOnRN(handleNativeScroll, nextY)
      if (windowed && Math.abs(center - lastWindowCenter.value) >= 4) {
        lastWindowCenter.value = center
        scheduleOnRN(updateWindow, center)
      }
      if (hasOnScroll) scheduleOnRN(forwardScroll, event)
    },
  })

  const clearDragFallback = useCallback(() => {
    if (dragFallbackRef.current) clearTimeout(dragFallbackRef.current)
    dragFallbackRef.current = null
  }, [])

  const nearestEnabledIndex = useCallback(
    (requested: number) => {
      const bounded = Math.max(0, Math.min(options.length - 1, requested))
      for (let distance = 0; distance < options.length; distance += 1) {
        const before = bounded - distance
        if (before >= 0 && !options[before]?.disabled) return before
        const after = bounded + distance
        if (after < options.length && !options[after]?.disabled) return after
      }
      return -1
    },
    [options],
  )

  const scrollToIndex = useCallback(
    (targetIndex: number, animated: boolean, force = false) => {
      const targetY = targetIndex * itemHeight
      if (!force && Math.abs(nativeScrollYRef.current - targetY) < 1) {
        pendingTargetRef.current = null
        return
      }
      const scrollView = scrollRef.current
      if (!scrollView) return
      pendingTargetRef.current = targetIndex
      isProgrammaticScrollRef.current = true
      scrollView.scrollTo({ y: targetY, animated })
      if (!animated) scrollY.value = targetY
    },
    [itemHeight, scrollY],
  )

  const commitScroll = useCallback(
    (offsetY: number) => {
      clearDragFallback()
      clearIdleSettle()
      isDraggingRef.current = false
      isMomentumRef.current = false
      nativeScrollYRef.current = offsetY
      scrollY.value = offsetY
      const nextIndex = nearestEnabledIndex(Math.round(offsetY / itemHeight))
      if (nextIndex < 0) return
      const targetY = nextIndex * itemHeight
      if (Math.abs(offsetY - targetY) >= 1) scrollToIndex(nextIndex, shouldAnimate, true)
      else pendingTargetRef.current = null
      onSelect(nextIndex)
    },
    [
      clearDragFallback,
      clearIdleSettle,
      itemHeight,
      nearestEnabledIndex,
      onSelect,
      scrollToIndex,
      scrollY,
      shouldAnimate,
    ],
  )

  commitScrollRef.current = commitScroll

  const tryInitialAndroidPosition = useCallback(() => {
    if (
      Platform.OS === 'ios' ||
      didInitialLayoutScrollRef.current ||
      hasUserStartedDraggingRef.current ||
      !didReceiveInitialLayoutRef.current ||
      !didReceiveInitialContentSizeRef.current
    ) {
      return
    }
    const targetY = selectedIndex * itemHeight
    const scrollView = scrollRef.current
    if (!scrollView) return
    isProgrammaticScrollRef.current = true
    scrollView.scrollTo({ y: targetY, animated: false })
    scrollY.value = targetY
    didInitialLayoutScrollRef.current = true
    if (initialPositionFrameRef.current !== null) {
      cancelAnimationFrame(initialPositionFrameRef.current)
    }
    initialPositionFrameRef.current = requestAnimationFrame(() => {
      initialPositionFrameRef.current = null
      if (hasUserStartedDraggingRef.current || Math.abs(nativeScrollYRef.current - targetY) < 1) {
        return
      }
      const currentScrollView = scrollRef.current
      if (!currentScrollView) return
      isProgrammaticScrollRef.current = true
      currentScrollView.scrollTo({ y: targetY, animated: false })
      scrollY.value = targetY
    })
  }, [itemHeight, scrollY, selectedIndex])

  useEffect(() => {
    const targetY = selectedIndex * itemHeight
    if (!didInitialSyncEffectRef.current) {
      didInitialSyncEffectRef.current = true
      if (Platform.OS === 'ios') {
        if (Math.abs(nativeScrollYRef.current - targetY) >= 1) {
          const scrollView = scrollRef.current
          if (scrollView) {
            isProgrammaticScrollRef.current = true
            scrollView.scrollTo({ y: targetY, animated: false })
          }
        }
        scrollY.value = targetY
        didInitialLayoutScrollRef.current = true
      }
      return
    }
    if (
      Platform.OS !== 'ios' &&
      !didInitialLayoutScrollRef.current &&
      !hasUserStartedDraggingRef.current
    ) {
      return
    }
    if (pendingTargetRef.current === selectedIndex) return
    if (Math.abs(nativeScrollYRef.current - targetY) < 1) return
    scrollToIndex(selectedIndex, shouldAnimate)
  }, [itemHeight, scrollToIndex, scrollY, selectedIndex, shouldAnimate])

  useEffect(() => {
    lastWindowCenter.value = selectedIndex
    updateWindow(selectedIndex)
  }, [lastWindowCenter, selectedIndex, updateWindow])

  useEffect(
    () => () => {
      clearDragFallback()
      clearIdleSettle()
      if (initialPositionFrameRef.current !== null) {
        cancelAnimationFrame(initialPositionFrameRef.current)
      }
    },
    [clearDragFallback, clearIdleSettle],
  )

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      scrollViewProps?.onLayout?.(event)
      if (Platform.OS !== 'ios' && event.nativeEvent.layout.height > 0) {
        didReceiveInitialLayoutRef.current = true
        tryInitialAndroidPosition()
      }
    },
    [scrollViewProps, tryInitialAndroidPosition],
  )

  const handleContentSizeChange = useCallback(
    (width: number, height: number) => {
      scrollViewProps?.onContentSizeChange?.(width, height)
      const minimumContentHeight = (options.length + sidePadding * 2) * itemHeight
      if (Platform.OS !== 'ios' && width > 0 && height >= minimumContentHeight - 1) {
        didReceiveInitialContentSizeRef.current = true
        tryInitialAndroidPosition()
      }
    },
    [itemHeight, options.length, scrollViewProps, sidePadding, tryInitialAndroidPosition],
  )

  const handleOptionPress = useCallback(
    (targetIndex: number) => {
      if (options[targetIndex]?.disabled) return
      scrollToIndex(targetIndex, shouldAnimate)
      onSelect(targetIndex)
    },
    [onSelect, options, scrollToIndex, shouldAnimate],
  )

  const handleScrollBeginDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      isDraggingRef.current = true
      hasUserStartedDraggingRef.current = true
      isProgrammaticScrollRef.current = false
      isMomentumRef.current = false
      pendingTargetRef.current = null
      clearDragFallback()
      clearIdleSettle()
      scrollViewProps?.onScrollBeginDrag?.(event)
    },
    [clearDragFallback, clearIdleSettle, scrollViewProps],
  )

  const handleScrollEndDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollViewProps?.onScrollEndDrag?.(event)
      nativeScrollYRef.current = event.nativeEvent.contentOffset.y
      clearIdleSettle()
      const velocity = Math.abs(event.nativeEvent.velocity?.y ?? 0)
      if (velocity < 0.05) {
        commitScroll(event.nativeEvent.contentOffset.y)
        return
      }
      clearDragFallback()
      dragFallbackRef.current = setTimeout(() => {
        if (isDraggingRef.current && !isMomentumRef.current) {
          commitScroll(event.nativeEvent.contentOffset.y)
        }
      }, 120)
    },
    [clearDragFallback, clearIdleSettle, commitScroll, scrollViewProps],
  )

  const handleMomentumScrollBegin = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      isDraggingRef.current = false
      isMomentumRef.current = true
      clearDragFallback()
      clearIdleSettle()
      scrollViewProps?.onMomentumScrollBegin?.(event)
    },
    [clearDragFallback, clearIdleSettle, scrollViewProps],
  )

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollViewProps?.onMomentumScrollEnd?.(event)
      const offsetY = event.nativeEvent.contentOffset.y
      nativeScrollYRef.current = offsetY
      clearIdleSettle()
      isDraggingRef.current = false
      isMomentumRef.current = false
      if (Platform.OS !== 'ios' && !didInitialLayoutScrollRef.current) return
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false
        nativeScrollYRef.current = offsetY
        return
      }
      commitScroll(offsetY)
    },
    [clearIdleSettle, commitScroll, scrollViewProps],
  )

  const rowClasses = useMemo(
    () => ({
      base: semanticClassName(classNames, 'option', 'flex-1 items-center justify-center'),
      selected: semanticClassName(classNames, 'selectedOption', ''),
      disabled: semanticClassName(classNames, 'disabledOption', ''),
      label: semanticClassName(
        classNames,
        'optionLabel',
        'text-center text-tsuki-picker-item-font-size text-tsuki-foreground',
      ),
      selectedLabel: semanticClassName(classNames, 'selectedOptionLabel', ''),
    }),
    [classNames],
  )

  return (
    <View
      {...classNameProps(semanticClassName(classNames, 'column', 'min-w-0 flex-1'))}
      style={styles?.column}
      testID={`picker-column-${index}`}
    >
      <AnimatedScrollView
        {...scrollViewProps}
        ref={scrollRef}
        accessibilityRole="adjustable"
        contentOffset={
          Platform.OS === 'ios'
            ? { x: 0, y: selectedIndex * itemHeight }
            : scrollViewProps?.contentOffset
        }
        style={[{ flex: 1 }, scrollViewProps?.style]}
        contentContainerStyle={[
          { paddingVertical: sidePadding * itemHeight },
          scrollViewProps?.contentContainerStyle,
        ]}
        decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.985}
        onLayout={handleLayout}
        onContentSizeChange={handleContentSizeChange}
        onMomentumScrollBegin={handleMomentumScrollBegin}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        nestedScrollEnabled={scrollViewProps?.nestedScrollEnabled ?? true}
        onScroll={animatedScrollHandler}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        snapToInterval={itemHeight}
        testID={`picker-scroll-${index}`}
      >
        {window.start > 0 ? <View style={{ height: window.start * itemHeight }} /> : null}
        {options.slice(window.start, window.end).map((option, offset) => {
          const optionIndex = window.start + offset
          return (
            <PickerOptionRow
              baseClassName={rowClasses.base}
              columnIndex={index}
              disabledClassName={rowClasses.disabled}
              index={optionIndex}
              itemHeight={itemHeight}
              key={`${String(option.value)}-${optionIndex}`}
              labelClassName={rowClasses.label}
              onSelect={handleOptionPress}
              option={option}
              scrollY={scrollY}
              selected={optionIndex === selectedIndex}
              selectedIndex={selectedIndex}
              selectedClassName={rowClasses.selected}
              selectedLabelClassName={rowClasses.selectedLabel}
              shouldAnimate={shouldAnimate}
              styles={styles}
            />
          )
        })}
        {window.end < options.length ? (
          <View style={{ height: (options.length - window.end) * itemHeight }} />
        ) : null}
      </AnimatedScrollView>
    </View>
  )
})

PickerColumn.displayName = 'PickerColumn'
