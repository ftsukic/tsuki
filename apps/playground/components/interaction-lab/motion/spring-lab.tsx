import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionValue } from '@tsuki-v2/motion/useMotionValue'
import { LabSection } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'

export function SpringLab() {
  const { semantic: token } = useTsukiTheme()
  const [damping, setDamping] = useState(18)
  const [stiffness, setStiffness] = useState(180)
  const [mass, setMass] = useState(1)
  const [status, setStatus] = useState('Ready')
  const controller = useMotionValue(0)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: controller.value.get() * 132 }],
  }))

  const play = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('正在前往目标值 1')
    controller.animateTo(1, { type: 'spring', damping, stiffness, mass }, (finished) => {
      setStatus(finished ? '已完成，目标值为 1' : '已中断')
    })
  }
  const reset = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('就绪')
  }

  return (
    <LabSection title="弹簧动画" description="编辑弹簧物理参数，再从相同起始值重新播放。">
      <View style={[styles.track, { backgroundColor: token.colorBackground }]}>
        <Animated.View
          style={[styles.dot, { backgroundColor: token.colorPrimary }, animatedStyle]}
        />
      </View>
      <ParameterControl
        label="阻尼系数"
        value={damping}
        onChange={setDamping}
        min={4}
        max={36}
        step={2}
      />
      <ParameterControl
        label="刚度系数"
        value={stiffness}
        onChange={setStiffness}
        min={40}
        max={400}
        step={20}
      />
      <ParameterControl
        label="质量"
        value={mass}
        onChange={setMass}
        min={0.5}
        max={3}
        step={0.25}
        decimals={2}
      />
      <ValueDisplay label="目标值 / 完成状态" value={status} />
      <View style={styles.actions}>
        <ResetButton label="播放弹簧动画" onPress={play} />
        <ResetButton label="重置" onPress={reset} />
      </View>
    </LabSection>
  )
}

const styles = StyleSheet.create({
  track: { height: 42, borderRadius: 14, justifyContent: 'center', paddingHorizontal: 8 },
  dot: { width: 26, height: 26, borderRadius: 13 },
  actions: { flexDirection: 'row', gap: 8 },
})
