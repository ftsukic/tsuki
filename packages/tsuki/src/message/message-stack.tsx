import { useContext, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { LinearTransition, useAnimatedStyle } from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { useMotionConfig } from '../motion/useMotionConfig'
import { useMotionValue } from '../motion/useMotionValue'
import { useTsukiTheme } from '../theme/theme'
import { MessageContent } from './message-content'
import type { MessageOptions } from './types'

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
  const { value: progress, animateTo } = useMotionValue(0)
  const enteredRef = useRef(false)
  const exitedRef = useRef(false)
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
    if (phase === 'active') {
      if (enteredRef.current) return
      animateTo(1, { duration: theme.components.Message.animationDuration }, (finished) => {
        if (finished && request.phase === 'active') {
          enteredRef.current = true
          request.options.afterOpen?.()
        }
      })
      return
    }

    if (exitedRef.current) return
    animateTo(
      0,
      { duration: Math.round(theme.components.Message.animationDuration * 0.82) },
      (finished) => {
        if (finished) {
          exitedRef.current = true
          onExit(request.id)
        }
      },
    )
  }, [animateTo, onExit, phase, progress, request, theme.components.Message.animationDuration])

  useEffect(() => {
    if (phase !== 'active' || !Number.isFinite(duration) || duration <= 0) return
    const timer = setTimeout(() => onClose(request.id), duration)
    return () => clearTimeout(timer)
  }, [duration, onClose, options, phase, request])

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
