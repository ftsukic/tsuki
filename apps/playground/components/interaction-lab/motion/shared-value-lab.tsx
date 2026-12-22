import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionValue } from '@tsuki-v2/motion/useMotionValue'
import { LabSection } from '../common/lab-screen'
import { ResetButton } from '../common/reset-button'

export function SharedValueLab() {
  const { semantic: token } = useTsukiTheme()
  const [status, setStatus] = useState('Ready')
  const controller = useMotionValue(0)
  const animatedStyle = useAnimatedStyle(() => {
    const progress = controller.value.get()
    return {
      opacity: 1 - progress * 0.35,
      transform: [{ translateX: progress * 56 }, { scale: 1 - progress * 0.2 }],
    }
  })

  const play = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('已启动：共享值同时驱动三种视觉属性')
    controller.animateTo(1, { duration: 650 }, (finished) =>
      setStatus(finished ? '透明度、缩放和平移均已完成' : '已中断'),
    )
  }
  const reset = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('就绪')
  }

  return (
    <LabSection
      title="共享值"
      description="单个 UI 线程值控制透明度和两种变换，无需逐帧更新 React 状态。"
    >
      <View style={[styles.stage, { backgroundColor: token.colorBackground }]}>
        <Animated.View
          style={[styles.preview, { backgroundColor: token.colorPrimary }, animatedStyle]}
        />
      </View>
      <View style={styles.actions}>
        <ResetButton label="播放" onPress={play} />
        <ResetButton label="重置" onPress={reset} />
      </View>
      <Text>{status}</Text>
    </LabSection>
  )
}

const styles = StyleSheet.create({
  stage: { height: 110, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  preview: { width: 62, height: 62, borderRadius: 20 },
  actions: { flexDirection: 'row', gap: 8 },
})
