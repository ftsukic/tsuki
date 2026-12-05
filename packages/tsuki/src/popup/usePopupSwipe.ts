import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import type { GestureType } from 'react-native-gesture-handler'
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'
import type { SharedValue, WithSpringConfig } from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'
import { resolveAxisLock } from '../gesture/resolve'
import type { PanAxis } from '../gesture/types'
import { createMotionSpringOnUI, scaleSpringConfig } from '../motion/animation'
import { useMotionConfig } from '../motion/useMotionConfig'
import {
  resolveAllowedSwipeDirections,
  resolveSwipeAxis,
  resolveSwipeDragRatio,
  resolveSwipeOffset,
  shouldCommitSwipeClose,
} from './swipe'
import type { PopupPosition, PopupSwipeDirection, PopupSwipeDragArea } from './types'

export interface UsePopupSwipeOptions {
  position: PopupPosition
  visible: boolean
  stage: 'enter' | 'exit'
  allowSwipeDirections?: PopupSwipeDirection | PopupSwipeDirection[]
  exitDirection?: PopupSwipeDirection
  distanceToClose: number
  speedToClose: number
  resistance: number
  swipeEnabled: boolean
  scrollable: boolean
  dragArea: PopupSwipeDragArea
  panelWidth: SharedValue<number>
  panelHeight: SharedValue<number>
  maskDragProgress?: SharedValue<number>
  onSwipeCommit: (direction: PopupSwipeDirection) => void
}

export function usePopupSwipe({
  position,
  visible,
  stage,
  allowSwipeDirections,
  distanceToClose,
  speedToClose,
  resistance,
  swipeEnabled,
  scrollable,
  dragArea,
  panelWidth,
  panelHeight,
  maskDragProgress,
  onSwipeCommit,
}: UsePopupSwipeOptions) {
  const { durationScale, shouldAnimate } = useMotionConfig()
  const springConfig = useMemo<WithSpringConfig>(
    () => scaleSpringConfig(undefined, durationScale),
    [durationScale],
  )
  const directions = useMemo(
    () => resolveAllowedSwipeDirections(position, allowSwipeDirections),
    [allowSwipeDirections, position],
  )
  const swipeAxis = resolveSwipeAxis(directions)
  const panAxis: PanAxis = swipeAxis === 'none' ? 'auto' : swipeAxis

  const dragX = useSharedValue(0)
  const dragY = useSharedValue(0)
  const releaseX = useSharedValue(0)
  const releaseY = useSharedValue(0)
  const activeExitDirCode = useSharedValue(0)
  const scrollOffsetY = useSharedValue(0)
  const scrollContentHeight = useSharedValue(0)
  const scrollViewportHeight = useSharedValue(0)
  const isDragging = useSharedValue(false)
  const lockedAxis = useSharedValue<-1 | 0 | 1>(0)
  const translationAnchorX = useSharedValue(0)
  const translationAnchorY = useSharedValue(0)
  const gestureStartX = useSharedValue(0)
  const gestureStartY = useSharedValue(0)
  const scrollGateDirection = useSharedValue(0)
  const previousVisible = useRef(false)
  const visibleRef = useRef(visible)
  const stageRef = useRef(stage)
  const declineTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const declineGenRef = useRef(0)

  const handleSwipeCommit = useCallback(
    (direction: PopupSwipeDirection) => {
      const generation = ++declineGenRef.current
      onSwipeCommit(direction)
      if (declineTimerRef.current) clearTimeout(declineTimerRef.current)
      declineTimerRef.current = setTimeout(() => {
        if (
          generation !== declineGenRef.current ||
          !visibleRef.current ||
          stageRef.current === 'exit'
        ) {
          return
        }
        scheduleOnUI(() => {
          'worklet'
          isDragging.set(false)
          activeExitDirCode.set(0)
          releaseX.set(0)
          releaseY.set(0)
          dragX.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          dragY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          maskDragProgress?.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
        })
      }, 48)
    },
    [
      activeExitDirCode,
      dragX,
      dragY,
      isDragging,
      maskDragProgress,
      onSwipeCommit,
      releaseX,
      releaseY,
      shouldAnimate,
      springConfig,
    ],
  )

  useLayoutEffect(() => {
    visibleRef.current = visible
    stageRef.current = stage
    if (!visible || stage === 'exit') {
      declineGenRef.current += 1
      if (declineTimerRef.current) clearTimeout(declineTimerRef.current)
      declineTimerRef.current = undefined
    }
    const isFreshOpen = visible && !previousVisible.current
    if (isFreshOpen) {
      dragX.set(0)
      dragY.set(0)
      maskDragProgress?.set(0)
      releaseX.set(0)
      releaseY.set(0)
      activeExitDirCode.set(0)
    }
    previousVisible.current = visible
  }, [activeExitDirCode, dragX, dragY, maskDragProgress, releaseX, releaseY, stage, visible])

  useEffect(
    () => () => {
      declineGenRef.current += 1
      if (declineTimerRef.current) clearTimeout(declineTimerRef.current)
    },
    [],
  )

  useEffect(
    () => () => {
      maskDragProgress?.set(0)
    },
    [maskDragProgress],
  )

  const scrollGesture = useMemo<GestureType | undefined>(
    () => (scrollable ? Gesture.Native() : undefined),
    [scrollable],
  )
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollOffsetY.set(event.contentOffset.y)
  })
  const handleScrollContentSizeChange = useCallback(
    (_width: number, height: number) => {
      scrollContentHeight.set(height)
    },
    [scrollContentHeight],
  )
  const handleScrollLayout = useCallback(
    (event: LayoutChangeEvent) => {
      scrollViewportHeight.set(event.nativeEvent.layout.height)
    },
    [scrollViewportHeight],
  )

  const panGesture = useMemo(() => {
    const enabled = swipeEnabled && visible && stage !== 'exit' && swipeAxis !== 'none'
    const pan = Gesture.Pan()
      .enabled(enabled)
      .minDistance(6)
      .onStart(() => {
        'worklet'
        if (!enabled) return
        isDragging.set(true)
        lockedAxis.set(0)
        translationAnchorX.set(0)
        translationAnchorY.set(0)
        gestureStartX.set(dragX.get())
        gestureStartY.set(dragY.get())
        scrollGateDirection.set(0)
        releaseX.set(0)
        releaseY.set(0)
        activeExitDirCode.set(0)
      })
      .onUpdate((event) => {
        'worklet'
        if (!enabled) return
        const nextLock = resolveAxisLock(
          panAxis,
          event.translationX,
          event.translationY,
          6,
          lockedAxis.get(),
        )
        if (nextLock === 0) return
        lockedAxis.set(nextLock)

        if (scrollable && dragArea === 'panel' && nextLock === -1) {
          const translationY = event.translationY - translationAnchorY.get()
          const directionCode = translationY > 0 ? 1 : translationY < 0 ? -1 : 0
          if (directionCode !== 0) {
            const atBoundary =
              directionCode > 0
                ? scrollOffsetY.get() <= 1
                : scrollOffsetY.get() + scrollViewportHeight.get() >= scrollContentHeight.get() - 1
            if (!atBoundary) {
              scrollGateDirection.set(directionCode)
              translationAnchorY.set(event.translationY)
              gestureStartY.set(dragY.get())
              return
            }
            if (scrollGateDirection.get() !== 0) {
              scrollGateDirection.set(0)
              translationAnchorY.set(event.translationY)
              gestureStartY.set(dragY.get())
              return
            }
          }
        }

        const offset = resolveSwipeOffset({
          translationX: gestureStartX.get() + event.translationX - translationAnchorX.get(),
          translationY: gestureStartY.get() + event.translationY - translationAnchorY.get(),
          lockedAxis: nextLock,
          directions,
          resistance,
        })
        dragX.set(offset.x)
        dragY.set(offset.y)
        maskDragProgress?.set(
          resolveSwipeDragRatio(offset.x, offset.y, panelWidth.get(), panelHeight.get()),
        )
      })
      .onEnd((event, success) => {
        'worklet'
        isDragging.set(false)
        if (!enabled || !success) {
          activeExitDirCode.set(0)
          releaseX.set(0)
          releaseY.set(0)
          dragX.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          dragY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          maskDragProgress?.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          return
        }
        const direction = shouldCommitSwipeClose({
          offsetX: dragX.get(),
          offsetY: dragY.get(),
          velocityX: event.velocityX,
          velocityY: event.velocityY,
          lockedAxis: lockedAxis.get(),
          directions,
          width: panelWidth.get(),
          height: panelHeight.get(),
          distanceToClose,
          speedToClose,
        })
        if (!direction) {
          activeExitDirCode.set(0)
          releaseX.set(0)
          releaseY.set(0)
          dragX.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          dragY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          maskDragProgress?.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          return
        }

        releaseX.set(dragX.get())
        releaseY.set(dragY.get())
        activeExitDirCode.set(
          direction === 'top' ? 1 : direction === 'bottom' ? 2 : direction === 'left' ? 3 : 4,
        )
        maskDragProgress?.set(
          resolveSwipeDragRatio(dragX.get(), dragY.get(), panelWidth.get(), panelHeight.get()),
        )
        scheduleOnRN(handleSwipeCommit, direction)
      })
      .onFinalize((_event, success) => {
        'worklet'
        if (!success && isDragging.get() && activeExitDirCode.get() === 0) {
          isDragging.set(false)
          releaseX.set(0)
          releaseY.set(0)
          dragX.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          dragY.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
          maskDragProgress?.set(createMotionSpringOnUI(0, springConfig, shouldAnimate))
        }
      })

    if (scrollable && dragArea === 'panel' && scrollGesture) {
      pan.simultaneousWithExternalGesture(scrollGesture)
    }
    return pan
  }, [
    activeExitDirCode,
    directions,
    distanceToClose,
    dragArea,
    dragX,
    dragY,
    gestureStartX,
    gestureStartY,
    handleSwipeCommit,
    isDragging,
    lockedAxis,
    maskDragProgress,
    panAxis,
    panelHeight,
    panelWidth,
    releaseX,
    releaseY,
    resistance,
    scrollGateDirection,
    scrollGesture,
    scrollOffsetY,
    scrollable,
    scrollContentHeight,
    scrollViewportHeight,
    speedToClose,
    shouldAnimate,
    springConfig,
    swipeAxis,
    swipeEnabled,
    translationAnchorX,
    translationAnchorY,
    visible,
    stage,
  ])

  return {
    activeExitDirCode,
    dragX,
    dragY,
    isDragging,
    panGesture,
    releaseX,
    releaseY,
    scrollContentHeight,
    scrollGesture,
    scrollHandler,
    scrollOffsetY,
    scrollViewportHeight,
    handleScrollContentSizeChange,
    handleScrollLayout,
  }
}
