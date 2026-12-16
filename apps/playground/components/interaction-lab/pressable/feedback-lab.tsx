import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { PressFeedbackMode } from '@tsuki-v2/motion/presets'
import { PressableRuntime } from '@tsuki-v2/pressable/pressable'
import type { PressFeedback } from '@tsuki-v2/pressable/types'
import { LabSection } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'

const modes: { label: string; value: PressFeedbackMode }[] = [
  { label: '透明度', value: 'opacity' },
  { label: '缩放', value: 'scale' },
  { label: '背景色', value: 'background' },
  { label: '叠加层', value: 'overlay' },
  { label: '无反馈', value: 'none' },
]

export function FeedbackLab() {
  const { semantic: token } = useTsukiTheme()
  const [mode, setMode] = useState<PressFeedbackMode>('scale')
  const [pressedOpacity, setPressedOpacity] = useState(0.72)
  const [pressedScale, setPressedScale] = useState(0.94)
  const [disabled, setDisabled] = useState(false)
  const [testOnlyPressed, setTestOnlyPressed] = useState(false)
  const [events, setEvents] = useState<string[]>([])

  const feedback = createFeedback(mode, pressedOpacity, pressedScale, token.colorPrimary)
  const record = (event: string) => setEvents((current) => [...current.slice(-7), event])

  return (
    <LabSection
      title="反馈模式"
      description="此目标由 v2 PressableRuntime 渲染，并转发原生 Pressable 事件属性。"
    >
      <View style={styles.modeList}>
        {modes.map(({ label, value }) => (
          <ModeButton
            active={mode === value}
            key={value}
            label={label}
            onPress={() => {
              setMode(value)
              record('反馈模式 → ' + value)
            }}
            testID={'press-feedback-' + value}
          />
        ))}
      </View>
      {mode === 'opacity' ? (
        <ParameterControl
          label="按下透明度"
          value={pressedOpacity}
          onChange={setPressedOpacity}
          min={0.4}
          max={0.9}
          step={0.1}
          decimals={1}
        />
      ) : null}
      {mode === 'scale' ? (
        <ParameterControl
          label="按下缩放"
          value={pressedScale}
          onChange={setPressedScale}
          min={0.85}
          max={0.99}
          step={0.02}
          decimals={2}
        />
      ) : null}
      <PressableRuntime
        accessibilityRole="button"
        accessibilityState={{ disabled, selected: testOnlyPressed }}
        className="rounded-2xl bg-slate-100 px-5 py-4 dark:bg-slate-800"
        disabled={disabled}
        feedback={feedback}
        hitSlop={8}
        onLongPress={() => record('long press')}
        onPress={() => record('press')}
        onPressIn={() => record('press in')}
        onPressOut={() => record('press out')}
        pressRetentionOffset={{ top: 24, right: 24, bottom: 24, left: 24 }}
        style={styles.target}
        testID="pressable-lab-target"
        testOnly_pressed={testOnlyPressed}
      >
        <Text style={[styles.targetTitle, { color: token.colorForeground }]}>
          {disabled ? '已禁用' : '按下、长按或快速点击'}
        </Text>
        <Text style={[styles.targetDescription, { color: token.colorMuted }]}>
          在松开前拖出目标区域，可查看手势取消效果。
        </Text>
      </PressableRuntime>
      <View style={styles.actions}>
        <ResetButton
          label={disabled ? '启用目标' : '禁用目标'}
          onPress={() => setDisabled((current) => !current)}
        />
        <ResetButton
          label={testOnlyPressed ? '清除测试按压状态' : '设置测试按压状态'}
          onPress={() => setTestOnlyPressed((current) => !current)}
        />
        <ResetButton label="清除事件" onPress={() => setEvents([])} />
      </View>
      <ValueDisplay label="反馈模式" value={mode} />
      <ValueDisplay
        label="原生事件顺序"
        value={events.length ? events.join(' → ') : '尚无事件'}
      />
    </LabSection>
  )
}

function ModeButton({
  active,
  label,
  onPress,
  testID,
}: {
  active: boolean
  label: string
  onPress: () => void
  testID: string
}) {
  const { semantic: token } = useTsukiTheme()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.mode,
        {
          backgroundColor: active ? token.colorPrimary : token.colorBackground,
          borderColor: active ? token.colorPrimary : token.colorBorder,
        },
      ]}
      testID={testID}
    >
      <Text style={{ color: active ? token.colorPrimaryForeground : token.colorForeground }}>{label}</Text>
    </Pressable>
  )
}

function createFeedback(
  mode: PressFeedbackMode,
  pressedOpacity: number,
  pressedScale: number,
  pressedColor: string,
): PressFeedback {
  switch (mode) {
    case 'opacity':
      return { mode, pressedOpacity }
    case 'scale':
      return { mode, pressedScale }
    case 'background':
      return { mode, idleColor: 'transparent', pressedColor }
    case 'overlay':
      return { mode, color: pressedColor }
    case 'none':
      return { mode }
  }
}

const styles = StyleSheet.create({
  modeList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mode: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  target: {
    minHeight: 76,
    justifyContent: 'center',
    gap: 4,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#9ca3af',
  },
  targetTitle: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
  targetDescription: { fontSize: 12, lineHeight: 17 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
