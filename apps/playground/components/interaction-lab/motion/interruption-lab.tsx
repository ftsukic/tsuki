import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionValue } from "@tsuki-v2/motion/useMotionValue"
import { LabSection } from '../common/lab-screen'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'

export function InterruptionLab() {
  const { semantic: token } = useTsukiTheme()
  const [target, setTarget] = useState(1)
  const [status, setStatus] = useState('Ready')
  const controller = useMotionValue(0)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: controller.value.get() * 132 }],
  }))

  const animateToTarget = (nextTarget: number) => {
    setTarget(nextTarget)
    setStatus(`正在前往目标值 ${nextTarget}`)
    controller.animateTo(nextTarget, { duration: 1200 }, (finished) =>
      setStatus(finished ? `已到达目标值 ${nextTarget}` : '已中断'),
    )
  }
  const reset = () => {
    controller.cancel()
    controller.value.set(0)
    setTarget(1)
    setStatus('就绪')
  }
  const cancel = () => {
    controller.cancel()
    setStatus('已在当前位置取消')
  }

  return (
    <LabSection
      title="动画中断"
      description="在共享值动画运行时反向改变目标值。"
    >
      <View style={[styles.track, { backgroundColor: token.colorBackground }]}>
        <Animated.View
          style={[styles.dot, { backgroundColor: token.colorPrimary }, animatedStyle]}
        />
      </View>
      <ValueDisplay label="当前目标值" value={target} />
      <ValueDisplay label="完成状态" value={status} />
      <View style={styles.actions}>
        <ResetButton label="动画到 1" onPress={() => animateToTarget(1)} />
        <ResetButton label="反向到 0" onPress={() => animateToTarget(0)} />
        <ResetButton label="取消" onPress={cancel} />
        <ResetButton label="重置" onPress={reset} />
      </View>
    </LabSection>
  )
}

const styles = StyleSheet.create({
  track: { height: 42, borderRadius: 14, justifyContent: 'center', paddingHorizontal: 8 },
  dot: { width: 26, height: 26, borderRadius: 13 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
