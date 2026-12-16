import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionValue } from "@tsuki-v2/motion/useMotionValue"
import { LabSection } from '../common/lab-screen'
import { ResetButton } from '../common/reset-button'

export function TimingSpringCompareLab() {
  const { semantic: token } = useTsukiTheme()
  const [status, setStatus] = useState('Ready')
  const timing = useMotionValue(0)
  const spring = useMotionValue(0)
  const timingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: timing.value.get() * 100 }],
  }))
  const springStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: spring.value.get() * 100 }],
  }))

  const play = () => {
    timing.cancel()
    spring.cancel()
    timing.value.set(0)
    spring.value.set(0)
    setStatus('时序动画和弹簧动画已同时开始')
    timing.animateTo(1, { duration: 650 }, (finished) =>
      setStatus(finished ? '两段动画均已完成' : '时序动画已中断'),
    )
    spring.animateTo(1, { type: 'spring', damping: 18, stiffness: 180, mass: 1 }, (finished) => {
      if (!finished) setStatus('弹簧动画已中断')
    })
  }
  const reset = () => {
    timing.cancel()
    spring.cancel()
    timing.value.set(0)
    spring.value.set(0)
    setStatus('就绪')
  }

  return (
    <LabSection
      title="时序动画与弹簧动画对比"
      description="两个动画使用相同目标值，并通过 MotionValue 并行运行。"
    >
      {[
        { label: '时序动画 · 650 ms', style: timingStyle },
        { label: '弹簧动画 · stiffness 180', style: springStyle },
      ].map((item) => (
        <View key={item.label} style={styles.row}>
          <Text style={styles.label}>{item.label}</Text>
          <View style={[styles.track, { backgroundColor: token.colorBackground }]}>
            <Animated.View
              style={[styles.dot, { backgroundColor: token.colorPrimary }, item.style]}
            />
          </View>
        </View>
      ))}
      <Text style={{ color: token.colorMuted }}>{status}</Text>
      <View style={styles.actions}>
        <ResetButton label="同时播放" onPress={play} />
        <ResetButton label="重置" onPress={reset} />
      </View>
    </LabSection>
  )
}

const styles = StyleSheet.create({
  row: { gap: 6 },
  label: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
  track: { height: 40, borderRadius: 14, justifyContent: 'center', paddingHorizontal: 8 },
  dot: { width: 24, height: 24, borderRadius: 12 },
  actions: { flexDirection: 'row', gap: 8 },
})
