import { useCallback, useEffect, useRef } from 'react'
import {
  cancelAnimation,
  ReduceMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

export interface MotionTimerController {
  schedule: (duration: number, onComplete: () => void) => void
  cancel: () => void
}

export function useMotionTimer(): MotionTimerController {
  const timer = useSharedValue(0)
  const generationRef = useRef(0)
  const onCompleteRef = useRef<(() => void) | null>(null)
  const mountedRef = useRef(false)

  const cancel = useCallback(() => {
    generationRef.current += 1
    onCompleteRef.current = null
    cancelAnimation(timer)
  }, [timer])

  const complete = useCallback((generation: number, finished: boolean) => {
    if (!mountedRef.current || generationRef.current !== generation) return

    const onComplete = onCompleteRef.current
    onCompleteRef.current = null
    generationRef.current += 1
    if (finished) onComplete?.()
  }, [])

  const schedule = useCallback(
    (duration: number, onComplete: () => void) => {
      cancel()
      const generation = generationRef.current
      onCompleteRef.current = onComplete
      const callback = (finished?: boolean) => {
        'worklet'
        scheduleOnRN(complete, generation, finished !== false)
      }

      timer.set(
        withDelay(
          Math.max(0, duration),
          withTiming(1, { duration: 1, reduceMotion: ReduceMotion.Never }, callback),
          ReduceMotion.Never,
        ),
      )
    },
    [cancel, complete, timer],
  )

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      cancel()
    }
  }, [cancel])

  return { schedule, cancel }
}
