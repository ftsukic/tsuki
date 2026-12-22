import { useContext, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { LinearTransition, useAnimatedStyle } from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { useMotionConfig } from '../motion/useMotionConfig'
import { useMotionTimer } from '../motion/useMotionTimer'
import { useMotionValue } from '../motion/useMotionValue'
import { useTsukiTheme } from '../theme/theme'
import { MessageContent } from './message-content'
import type { MessageOptions } from './types'

const EXIT_FALLBACK_BUFFER_MS = 100

interface MessageStackRequest {
  readonly id: number
  options: MessageOptions
  phase: 'active' | 'exiting'
}

export interface MessageStackStore {
  subscribe(listener: () => void): () => void
  getSnapshot(): readonly MessageStackRequest[]
}

export interface MessageStackProps {
  store: MessageStackStore
  onClose(id: number): void
  onExit(id: number): void
}

export function MessageStack({ store, onClose, onExit }: MessageStackProps) {
  const requests = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const theme = useTsukiTheme()
  const insets = useContext(SafeAreaInsetsContext)
  const { durationScale, shouldAnimate } = useMotionConfig()
  const topRequest = requests.find((request) => request.phase === 'active') ?? requests[0]
  const topOffset = topRequest?.options.topOffset ?? theme.components.Message.topOffset
  const safeTop = Math.max(0, insets?.top ?? 0)
  const layout = useMemo(
    () =>
      shouldAnimate
        ? LinearTransition.duration(
            Math.max(1, theme.components.Message.animationDuration * durationScale),
          )
        : undefined,
    [durationScale, shouldAnimate, theme.components.Message.animationDuration],
  )

  return (
    <View
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        styles.stack,
        { paddingTop: safeTop + Math.max(0, topOffset) },
      ]}
      testID="message-stack"
    >
      {requests.map((request) => (
        <MessageStackItem
          key={request.id}
          layout={layout}
          onClose={onClose}
          onExit={onExit}
          request={request}
        />
      ))}
    </View>
  )
}

function MessageStackItem({
  request,
  layout,
  onClose,
  onExit,
}: {
  request: MessageStackRequest
  layout: ReturnType<typeof LinearTransition.duration> | undefined
  onClose: (id: number) => void
  onExit: (id: number) => void
}) {
  const theme = useTsukiTheme()
  const { durationScale, shouldAnimate } = useMotionConfig()
  const { value: progress, animateTo } = useMotionValue(0)
  const { schedule: scheduleClose, cancel: cancelClose } = useMotionTimer()
  const entryStartedRef = useRef(false)
  const exitStartedRef = useRef(false)
  const exitedRef = useRef(false)
  const closeStartedRef = useRef(false)
  const animateToRef = useRef(animateTo)
  const durationScaleRef = useRef(durationScale)
  const animationDurationRef = useRef(theme.components.Message.animationDuration)
  const onCloseRef = useRef(onClose)
  const onExitRef = useRef(onExit)
  const requestRef = useRef(request)
  useEffect(() => {
    animateToRef.current = animateTo
    durationScaleRef.current = durationScale
    animationDurationRef.current = theme.components.Message.animationDuration
    onCloseRef.current = onClose
    onExitRef.current = onExit
    requestRef.current = request
  })
  const options = request.options
  const phase = request.phase
  const animatedStyle = useAnimatedStyle(() => {
    const value = progress.get()
    return {
      opacity: value,
      transform: [{ translateY: (value - 1) * 8 }],
    }
  })
  const duration =
    options.duration ?? (options.type === 'loading' ? 0 : theme.components.Message.duration)

  useEffect(() => {
    if (phase !== 'active' || entryStartedRef.current) return
    entryStartedRef.current = true
    animateToRef.current(1, { duration: animationDurationRef.current }, (finished) => {
      const latestRequest = requestRef.current
      if (finished && latestRequest.phase === 'active') latestRequest.options.afterOpen?.()
    })
  }, [phase, request.id])

  useEffect(() => {
    if (phase !== 'exiting' || exitStartedRef.current || exitedRef.current) return
    exitStartedRef.current = true

    const exitDuration = Math.round(animationDurationRef.current * 0.82)
    let fallbackTimer: ReturnType<typeof setTimeout>
    const finishExit = () => {
      if (exitedRef.current) return
      exitedRef.current = true
      clearTimeout(fallbackTimer)
      onExitRef.current(request.id)
    }

    fallbackTimer = setTimeout(
      finishExit,
      Math.max(0, exitDuration * durationScaleRef.current) + EXIT_FALLBACK_BUFFER_MS,
    )
    animateToRef.current(0, { duration: exitDuration }, (finished) => {
      if (finished) finishExit()
    })

    return () => clearTimeout(fallbackTimer)
  }, [phase, request.id])

  useEffect(() => {
    if (
      phase !== 'active' ||
      closeStartedRef.current ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      cancelClose()
      return
    }

    const closeOnce = () => {
      if (closeStartedRef.current) return
      closeStartedRef.current = true
      onCloseRef.current(request.id)
    }

    if (shouldAnimate) scheduleClose(duration, closeOnce)
    const fallbackTimer = setTimeout(closeOnce, duration)
    return () => {
      cancelClose()
      clearTimeout(fallbackTimer)
    }
  }, [cancelClose, duration, options, phase, request, scheduleClose, shouldAnimate])

  const {
    afterClose: _afterClose,
    afterOpen: _afterOpen,
    duration: _duration,
    ...contentOptions
  } = options

  return (
    <Animated.View
      layout={layout}
      style={[styles.row, animatedStyle]}
      testID={options.testID ? `${options.testID}-stack-item` : `message-stack-item-${request.id}`}
    >
      <MessageContent {...contentOptions} stacked />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: 8,
  },
  row: {
    width: '100%',
  },
})
