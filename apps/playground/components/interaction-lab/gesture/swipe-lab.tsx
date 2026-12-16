import { useCallback, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { ChoiceControl } from '../common/choice-control'
import { LabSection } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'
import { useSwipeGesture } from '@tsuki-v2/gesture/swipe'
import type {
  GestureDirection,
  GestureLifecycleState,
  PanGestureFinalizeEvent,
  GestureSettleMode,
} from '@tsuki-v2/gesture/types'

const settleModes = [
  { label: '弹簧动画', value: 'spring' },
  { label: '衰减动画 + 弹簧回弹', value: 'decay' },
] as const

export function SwipeLab() {
  const { semantic: token } = useTsukiTheme()
  const [snapProfile, setSnapProfile] = useState<'two' | 'three'>('three')
  const [threshold, setThreshold] = useState(0.5)
  const [velocityProjection, setVelocityProjection] = useState(0.18)
  const [settleMode, setSettleMode] = useState<GestureSettleMode>('spring')
  const [damping, setDamping] = useState(20)
  const [stiffness, setStiffness] = useState(220)
  const [status, setStatus] = useState<GestureLifecycleState>('ended')
  const [direction, setDirection] = useState<GestureDirection>(null)
  const [result, setResult] = useState<PanGestureFinalizeEvent | null>(null)
  const [open, setOpen] = useState(false)
  const snapPoints = useMemo(
    () => (snapProfile === 'three' ? [-120, 0, 120] : [0, 120]),
    [snapProfile],
  )
  const onDirectionChange = useCallback((next: GestureDirection) => setDirection(next), [])
  const onFinalize = useCallback((event: PanGestureFinalizeEvent) => setResult(event), [])
  const swipe = useSwipeGesture({
    openValue: 120,
    closeValue: 0,
    bounds: { minX: -120, maxX: 120 },
    snapPoints,
    threshold,
    velocityProjection,
    settleMode,
    deceleration: 0.995,
    spring: { damping, stiffness, mass: 1 },
    onStateChange: setStatus,
    onDirectionChange,
    onFinalize,
    onOpenChange: setOpen,
    testID: 'swipe-lab-gesture',
  })
  const { translateX } = swipe
  const foregroundStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }))

  return (
    <LabSection title="滑动" description="在阈值附近缓慢释放，或快速轻甩，以比较吸附决策。">
      <ChoiceControl
        label="吸附点"
        value={snapProfile}
        options={[
          { label: '两个', value: 'two' },
          { label: '三个', value: 'three' },
        ]}
        onChange={setSnapProfile}
        testID="swipe-snap-profile"
      />
      <ParameterControl
        label="阈值"
        value={threshold}
        onChange={setThreshold}
        min={0.2}
        max={0.8}
        step={0.1}
        decimals={1}
      />
      <ParameterControl
        label="速度预估"
        value={velocityProjection}
        onChange={setVelocityProjection}
        min={0}
        max={0.5}
        step={0.05}
        decimals={2}
      />
      <ChoiceControl
        label="释放动效"
        value={settleMode}
        options={settleModes}
        onChange={setSettleMode}
        testID="swipe-settle-mode"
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
      <View style={styles.stage}>
        <View style={[styles.action, styles.leftAction, { backgroundColor: token.colorWarning }]}>
          <Text style={[styles.actionLabel, { color: token.colorForeground }]}>
            {snapProfile === 'three' ? '向左吸附' : '已关闭'}
          </Text>
        </View>
        <View style={[styles.action, styles.rightAction, { backgroundColor: token.colorSuccess }]}>
          <Text style={[styles.actionLabel, { color: token.colorForeground }]}>
            {open ? '已打开' : '向右吸附'}
          </Text>
        </View>
        <GestureDetector gesture={swipe.gesture}>
          <Animated.View
            accessibilityLabel="向左或向右滑动到吸附点"
            style={[
              styles.foreground,
              { backgroundColor: token.colorSurface, borderColor: token.colorBorder },
              foregroundStyle,
            ]}
            testID="swipe-lab-target"
          >
            <Text style={styles.foregroundLabel}>向左或向右滑动</Text>
          </Animated.View>
        </GestureDetector>
      </View>
      <View style={styles.actions}>
        <ActionButton label="向左吸附" onPress={() => swipe.snapTo(-120)} />
        <ActionButton label="向右打开" onPress={swipe.open} />
        <ActionButton label="切换" onPress={swipe.toggle} />
        <ResetButton onPress={swipe.close} label="关闭 / 重置" />
      </View>
      <View style={styles.values}>
        <ValueDisplay label="状态" value={status} />
        <ValueDisplay label="方向" value={direction ?? '—'} />
        <ValueDisplay label="已打开" value={open ? '是' : '否'} />
        <ValueDisplay
          label="最终位移"
          value={result ? `${Math.round(result.translationX)} px` : '—'}
        />
        <ValueDisplay
          label="释放速度"
          value={result ? `${Math.round(result.velocityX)} px/s` : '—'}
        />
        <ValueDisplay label="吸附目标" value={result ? `${Math.round(result.targetX)} px` : '—'} />
        <ValueDisplay
          label="已取消 / 已回弹"
          value={result?.state === 'cancelled' ? '是' : result ? '否' : '—'}
        />
      </View>
    </LabSection>
  )
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { semantic: token } = useTsukiTheme()
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.actionButton,
        { backgroundColor: token.colorBackground, borderColor: token.colorBorder },
      ]}
    >
      <Text style={styles.actionButtonLabel}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  stage: { height: 84, borderRadius: 14, overflow: 'hidden', justifyContent: 'center' },
  action: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  leftAction: { left: 0, alignItems: 'flex-start' },
  rightAction: { right: 0, alignItems: 'flex-end' },
  actionLabel: { fontSize: 12, fontWeight: '700' },
  foreground: {
    height: 84,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foregroundLabel: { fontSize: 14, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  actionButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionButtonLabel: { fontSize: 12, fontWeight: '600' },
  values: { gap: 5 },
})
