import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { ChoiceControl } from '../common/choice-control'
import { LabSection, useLabScrollControls } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'
import { usePanGesture } from '@tsuki-v2/gesture/pan'
import type {
  GestureDirection,
  GestureLifecycleState,
  PanAxis,
  PanGestureFinalizeEvent,
} from '@tsuki-v2/gesture/types'

const axes = [
  { label: "水平", value: 'horizontal' },
  { label: "垂直", value: 'vertical' },
  { label: '自动锁定', value: 'auto' },
] as const

export function PanLab() {
  const { semantic: token } = useTsukiTheme()
  const labScroll = useLabScrollControls()
  const [axis, setAxis] = useState<PanAxis>('auto')
  const [minDistance, setMinDistance] = useState(4)
  const [lockThreshold, setLockThreshold] = useState(8)
  const [activeOffset, setActiveOffset] = useState(0)
  const [failOffset, setFailOffset] = useState(0)
  const [maxDistance, setMaxDistance] = useState(180)
  const [bounded, setBounded] = useState(true)
  const [resistance, setResistance] = useState(0.8)
  const [damping, setDamping] = useState(20)
  const [stiffness, setStiffness] = useState(220)
  const [status, setStatus] = useState<GestureLifecycleState>('ended')
  const [direction, setDirection] = useState<GestureDirection>(null)
  const [result, setResult] = useState<PanGestureFinalizeEvent | null>(null)
  const onStateChange = useCallback(
    (next: GestureLifecycleState) => {
      setStatus(next)
      labScroll?.setEnabled(next !== 'active')
    },
    [labScroll],
  )
  const onDirectionChange = useCallback((next: GestureDirection) => setDirection(next), [])
  const onFinalize = useCallback((event: PanGestureFinalizeEvent) => setResult(event), [])
  const pan = usePanGesture({
    axis,
    axisLockThreshold: lockThreshold,
    minDistance,
    activeOffsetX: activeOffset ? [-activeOffset, activeOffset] : undefined,
    activeOffsetY: axis === 'vertical' ? [-2, 2] : undefined,
    failOffsetY: failOffset ? [-failOffset, failOffset] : undefined,
    maxDistance,
    bounds: bounded ? { minX: -100, maxX: 100, minY: -62, maxY: 62 } : undefined,
    resistance,
    spring: { damping, stiffness, mass: 1 },
    onStateChange,
    onDirectionChange,
    onFinalize,
    testID: 'pan-lab-gesture',
  })
  const { translateX, translateY } = pan
  const tileStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }, { translateY: translateY.get() }],
  }))

  return (
    <LabSection
      title="拖动"
      description="拖动方块。达到阈值后，自动锁定会选择方向轴。"
    >
      <ChoiceControl
        label="方向轴"
        value={axis}
        options={axes}
        onChange={setAxis}
        testID="pan-axis"
      />
      <ParameterControl
        label="最小距离"
        value={minDistance}
        onChange={setMinDistance}
        min={0}
        max={20}
        step={2}
        suffix=" px"
      />
      <ParameterControl
        label="方向轴锁定阈值"
        value={lockThreshold}
        onChange={setLockThreshold}
        min={2}
        max={24}
        step={2}
        suffix=" px"
      />
      <ParameterControl
        label="激活 X 偏移"
        value={activeOffset}
        onChange={setActiveOffset}
        min={0}
        max={30}
        step={5}
        suffix=" px"
      />
      <ParameterControl
        label="失败 Y 偏移"
        value={failOffset}
        onChange={setFailOffset}
        min={0}
        max={80}
        step={10}
        suffix=" px"
      />
      <ParameterControl
        label="最大距离"
        value={maxDistance}
        onChange={setMaxDistance}
        min={40}
        max={240}
        step={20}
        suffix=" px"
      />
      <ChoiceControl
        label="边界限制"
        value={bounded ? 'on' : 'off'}
        options={[
          { label: '开启', value: 'on' },
          { label: '关闭', value: 'off' },
        ]}
        onChange={(value) => setBounded(value === 'on')}
        testID="pan-bounds"
      />
      <ParameterControl
        label="阻尼"
        value={resistance}
        onChange={setResistance}
        min={0.1}
        max={1}
        step={0.1}
        decimals={1}
      />
      <ParameterControl
        label="弹簧阻尼 damping"
        value={damping}
        onChange={setDamping}
        min={8}
        max={36}
        step={2}
      />
      <ParameterControl
        label="弹簧刚度 stiffness"
        value={stiffness}
        onChange={setStiffness}
        min={100}
        max={400}
        step={20}
      />
      <View style={[styles.stage, { backgroundColor: token.colorBackground }]}>
        <View pointerEvents="none" style={styles.centerMark} />
        <GestureDetector gesture={pan.gesture}>
          <Animated.View
            accessibilityLabel="可拖动的平移方块"
            style={[styles.tile, { backgroundColor: token.colorPrimary }, tileStyle]}
            testID="pan-lab-tile"
          >
            <Text style={[styles.tileLabel, { color: token.colorPrimaryForeground }]}>拖动</Text>
          </Animated.View>
        </GestureDetector>
      </View>
      <View style={styles.values}>
        <ValueDisplay label="状态" value={status} />
        <ValueDisplay label="方向" value={direction ?? '—'} />
        <ValueDisplay
          label="最终位移"
          value={
            result
              ? `${Math.round(result.translationX)}, ${Math.round(result.translationY)} px`
              : '—'
          }
        />
        <ValueDisplay
          label="释放速度"
          value={
            result ? `${Math.round(result.velocityX)}, ${Math.round(result.velocityY)} px/s` : '—'
          }
        />
        <ValueDisplay
          label="稳定目标"
          value={result ? `${Math.round(result.targetX)}, ${Math.round(result.targetY)} px` : '—'}
        />
        <ValueDisplay
          label="已取消 / 已回弹"
          value={result?.state === 'cancelled' ? '是' : result ? '否' : '—'}
        />
      </View>
      <ResetButton onPress={pan.reset} label="重置拖动状态" />
    </LabSection>
  )
}

const styles = StyleSheet.create({
  stage: {
    height: 170,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  centerMark: {
    position: 'absolute',
    width: 1,
    height: 116,
    backgroundColor: '#94a3b8',
    opacity: 0.5,
  },
  tile: { width: 76, height: 76, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontSize: 14, fontWeight: '700' },
  values: { gap: 5 },
})
