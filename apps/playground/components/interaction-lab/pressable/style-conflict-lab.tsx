import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { PressFeedbackMode } from '@tsuki-v2/motion/presets'
import { PressableRuntime } from '@tsuki-v2/pressable/pressable'
import { LabSection } from '../common/lab-screen'
import { ResetButton } from '../common/reset-button'
import { ValueDisplay } from '../common/value-display'

export function StyleConflictLab() {
  const { semantic: token } = useTsukiTheme()
  const [mode, setMode] =
    useState<Extract<PressFeedbackMode, 'opacity' | 'scale' | 'background'>>('opacity')
  const [rootOpacity, setRootOpacity] = useState(false)
  const [rootTransform, setRootTransform] = useState(false)
  const [rootBackground, setRootBackground] = useState(false)
  const [explicitOpacity, setExplicitOpacity] = useState(false)
  const [explicitTransform, setExplicitTransform] = useState(false)
  const [explicitBackground, setExplicitBackground] = useState(false)
  const [events, setEvents] = useState<string[]>([])

  const rootStyle = {
    ...styles.root,
    ...(rootOpacity ? { opacity: 0.72 } : {}),
    ...(rootTransform ? { transform: [{ translateX: 8 }] } : {}),
    ...(rootBackground ? { backgroundColor: '#fb7185' } : {}),
  }
  const userStyle = {
    ...(explicitOpacity ? { opacity: 0.88 } : {}),
    ...(explicitTransform ? { transform: [{ translateX: -8 }] } : {}),
    ...(explicitBackground ? { backgroundColor: '#22c55e' } : {}),
  }
  const feedback =
    mode === 'opacity'
      ? { mode: 'opacity' as const, pressedOpacity: 0.5 }
      : mode === 'scale'
        ? { mode: 'scale' as const, pressedScale: 0.9 }
        : { mode: 'background' as const, idleColor: '#e0f2fe', pressedColor: token.colorPrimary }
  const record = (event: string) => setEvents((current) => [...current.slice(-5), event])
  const rootConflict =
    mode === 'opacity' ? rootOpacity : mode === 'scale' ? rootTransform : rootBackground
  const explicitConflict =
    mode === 'opacity' ? explicitOpacity : mode === 'scale' ? explicitTransform : explicitBackground

  return (
    <LabSection
      title="样式优先级"
      description="NativeWind 提供基础静态样式。styles.root 和 style 是显式的 Pressable 样式；发生冲突时会优先保留显式样式。"
    >
      <View style={styles.controls}>
        <ResetButton
          label={`反馈模式：${mode === 'opacity' ? '透明度' : mode === 'scale' ? '缩放' : '背景色'}`}
          onPress={() => {
            const modes = ['opacity', 'scale', 'background'] as const
            setMode(modes[(modes.indexOf(mode) + 1) % modes.length])
          }}
        />
        <ResetButton
          label={rootConflict ? '清除 styles.root 冲突' : '设置 styles.root 冲突'}
          onPress={() => {
            if (mode === 'opacity') setRootOpacity((value) => !value)
            else if (mode === 'scale') setRootTransform((value) => !value)
            else setRootBackground((value) => !value)
          }}
        />
        <ResetButton
          label={explicitConflict ? '清除样式冲突' : '设置样式冲突'}
          onPress={() => {
            if (mode === 'opacity') setExplicitOpacity((value) => !value)
            else if (mode === 'scale') setExplicitTransform((value) => !value)
            else setExplicitBackground((value) => !value)
          }}
        />
      </View>
      <PressableRuntime
        accessibilityRole="button"
        className="rounded-2xl bg-sky-100 px-5 py-4 dark:bg-sky-950"
        feedback={feedback}
        onPress={() => record('press')}
        onPressIn={() => record('in')}
        onPressOut={() => record('out')}
        style={[rootStyle, userStyle]}
        testID="style-conflict-target"
      >
        <Text style={styles.targetText}>按下以比较显式样式和反馈效果</Text>
      </PressableRuntime>
      <ValueDisplay
        label="优先级"
        value={
          explicitConflict
            ? 'style 样式覆盖 styles.root 和反馈效果'
            : rootConflict
              ? 'styles.root 样式覆盖反馈效果'
              : '反馈效果生效'
        }
      />
      <ValueDisplay label="事件顺序" value={events.join(' → ') || '尚无事件'} />
      <View style={styles.actions}>
        <ResetButton label="清除事件" onPress={() => setEvents([])} />
        <ResetButton
          label="重置样式冲突"
          onPress={() => {
            setRootOpacity(false)
            setRootTransform(false)
            setRootBackground(false)
            setExplicitOpacity(false)
            setExplicitTransform(false)
            setExplicitBackground(false)
            setMode('opacity')
          }}
        />
      </View>
    </LabSection>
  )
}

const styles = StyleSheet.create({
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  root: { minHeight: 70, justifyContent: 'center', padding: 16, borderRadius: 16 },
  targetText: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
})
