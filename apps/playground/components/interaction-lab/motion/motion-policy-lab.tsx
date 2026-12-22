import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionConfig } from '@tsuki-v2/motion/useMotionConfig'
import { useMotionValue } from '@tsuki-v2/motion/useMotionValue'
import { TsukiProvider } from '@tsuki-v2/theme/tsuki-provider'
import { LabSection } from '../common/lab-screen'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'
import { useDemoTheme } from '../../demo-provider'
import { useInteractionLab } from '../interaction-lab-provider'

export function MotionPolicyLab() {
  const { semantic: token } = useTsukiTheme()
  const { motion } = useInteractionLab()
  const { dark } = useDemoTheme()
  const [localScale, setLocalScale] = useState(0.5)

  return (
    <LabSection
      title="动效策略"
      description="外层 Provider 提供全局策略，内部 Provider 在局部覆盖时长比例。"
    >
      <ValueDisplay label="全局启用" value={motion.enabled ? '是' : '否'} />
      <ValueDisplay label="全局减少动态效果" value={motion.reducedMotion} />
      <ValueDisplay label="局部时长比例" value={localScale.toFixed(1) + '×'} />
      <View style={styles.actions}>
        {[0, 0.5, 1, 1.5].map((scale) => (
          <ResetButton key={scale} label={scale + '×'} onPress={() => setLocalScale(scale)} />
        ))}
      </View>
      <TsukiProvider
        scheme={dark ? 'dark' : 'light'}
        theme={{ motion: { ...motion, durationScale: localScale } }}
      >
        <LocalPolicyPreview color={token.colorPrimary} />
      </TsukiProvider>
    </LabSection>
  )
}

function LocalPolicyPreview({ color }: { color: string }) {
  const config = useMotionConfig()
  const [status, setStatus] = useState('Ready')
  const controller = useMotionValue(0)
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - controller.value.get() * 0.6,
    transform: [{ scale: 1 - controller.value.get() * 0.2 }],
  }))

  const play = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus(config.shouldAnimate ? '正在按局部策略运行' : '动效会立即完成')
    controller.animateTo(1, { duration: 600 }, (finished) =>
      setStatus(finished ? '局部策略动画已完成' : '已中断'),
    )
  }
  const reset = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('就绪')
  }

  return (
    <View style={styles.previewContainer}>
      <View style={styles.previewTrack}>
        <Animated.View style={[styles.preview, { backgroundColor: color }, animatedStyle]} />
      </View>
      <Text>当前效果：{config.shouldAnimate ? '播放动画' : '立即完成'}</Text>
      <Text>{status}</Text>
      <View style={styles.actions}>
        <ResetButton label="播放局部动画" onPress={play} />
        <ResetButton label="重置" onPress={reset} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  previewContainer: { gap: 10, padding: 12, borderRadius: 14 },
  previewTrack: { height: 64, alignItems: 'center', justifyContent: 'center' },
  preview: { width: 54, height: 54, borderRadius: 17 },
})
