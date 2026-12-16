import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useTsukiTheme } from '@ftsukic/tsuki'
import { useMotionValue } from "@tsuki-v2/motion/useMotionValue"
import { LabSection } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'

export function DecayLab() {
  const { semantic: token } = useTsukiTheme()
  const [velocity, setVelocity] = useState(900)
  const [deceleration, setDeceleration] = useState(0.94)
  const [bound, setBound] = useState(96)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [status, setStatus] = useState('Ready')
  const controller = useMotionValue(0)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: controller.value.get() }],
  }))

  const play = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('正在衰减')
    controller.decay(
      {
        velocity: velocity * direction,
        deceleration,
        clamp: [-bound, bound],
        rubberBandEffect: true,
        rubberBandFactor: 0.65,
      },
      (finished) => setStatus(finished ? '衰减动画已稳定' : '动画已中断'),
    )
  }
  const reset = () => {
    controller.cancel()
    controller.value.set(0)
    setStatus('就绪')
  }

  return (
    <LabSection
      title="衰减动画"
      description="初始速度、减速度和弹性边界会传递给 Motion 衰减动画原语。"
    >
      <View style={[styles.track, { backgroundColor: token.colorBackground }]}>
        <View
          style={[
            styles.bound,
            { transform: [{ translateX: -bound }], backgroundColor: token.colorBorder },
          ]}
        />
        <View
          style={[
            styles.bound,
            { transform: [{ translateX: bound }], backgroundColor: token.colorBorder },
          ]}
        />
        <Animated.View
          style={[styles.dot, { backgroundColor: token.colorPrimary }, animatedStyle]}
        />
      </View>
      <ParameterControl
        label="速度"
        value={velocity}
        onChange={setVelocity}
        min={200}
        max={1800}
        step={100}
        suffix=" px/s"
      />
      <ParameterControl
        label="减速度"
        value={deceleration}
        onChange={setDeceleration}
        min={0.86}
        max={0.98}
        step={0.02}
        decimals={2}
      />
      <ParameterControl
        label="边界"
        value={bound}
        onChange={setBound}
        min={48}
        max={120}
        step={12}
        suffix=" px"
      />
      <View style={styles.actions}>
        <ResetButton
          label={direction === 1 ? '方向：右' : '方向：左'}
          onPress={() => setDirection(direction === 1 ? -1 : 1)}
        />
        <ResetButton label="衰减动画" onPress={play} />
        <ResetButton label="重置" onPress={reset} />
      </View>
      <ValueDisplay label="目标值 / 完成状态" value={'±' + bound + ' px · ' + status} />
    </LabSection>
  )
}

const styles = StyleSheet.create({
  track: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bound: { position: 'absolute', left: '50%', top: 11, height: 30, width: 2 },
  dot: { width: 28, height: 28, borderRadius: 14 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
