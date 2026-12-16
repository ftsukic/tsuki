import { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTsukiTheme, Text } from '@ftsukic/tsuki'
import { ChoiceControl } from '../common/choice-control'
import { LabSection } from '../common/lab-screen'
import { ParameterControl } from '../common/parameter-control'
import { useInteractionLab } from '../interaction-lab-provider'
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'
import type { OverlayTransitionConfig } from '@tsuki-v2/overlay/transition/types'
import type { OverlayPhase, OverlayTransitionProgressListener } from '@tsuki-v2/overlay/types'

const CONTENT_PRESETS = [
  { label: '淡入淡出', value: 'fade' },
  { label: '缩放', value: 'scale' },
  { label: '缩放 + 淡入淡出', value: 'scale-fade' },
  { label: '向上滑入', value: 'slide-up' },
  { label: '向下滑出', value: 'slide-down' },
  { label: '向左滑入', value: 'slide-left' },
  { label: '向右滑入', value: 'slide-right' },
  { label: '向上淡入', value: 'fade-up' },
  { label: '进入 / 退出使用不同动效', value: 'overlay-asymmetric-test' },
] as const

const CHANNEL_ANIMATIONS = [
  { label: '时序动画', value: 'timing' },
  { label: '弹簧动画', value: 'spring' },
] as const

const MASK_PRESETS = [
  { label: '淡入淡出', value: 'fade' },
  { label: '无', value: 'none' },
] as const

type ContentPreset = (typeof CONTENT_PRESETS)[number]['value']
type ChannelAnimation = (typeof CHANNEL_ANIMATIONS)[number]['value']
type ProgressState = { progress: number; generation: number }

export function OverlayTransitionLab() {
  const { semantic: token } = useTsukiTheme()
  const { entries, mount, update, unmount, dispatchBack } = useOverlayRuntime()
  const { motion, setMotion } = useInteractionLab()
  const [preset, setPreset] = useState<ContentPreset>('scale-fade')
  const [maskPreset, setMaskPreset] = useState<(typeof MASK_PRESETS)[number]['value']>('fade')
  const [maskAnimation, setMaskAnimation] = useState<ChannelAnimation>('timing')
  const [contentAnimation, setContentAnimation] = useState<ChannelAnimation>('timing')
  const [maskDuration, setMaskDuration] = useState(180)
  const [contentDuration, setContentDuration] = useState(300)
  const [maskDamping, setMaskDamping] = useState(24)
  const [contentDamping, setContentDamping] = useState(26)
  const [maskStiffness, setMaskStiffness] = useState(220)
  const [contentStiffness, setContentStiffness] = useState(260)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [activePresetState, setActivePresetState] = useState<ContentPreset>('scale-fade')
  const [status, setStatus] = useState('就绪')
  const [progress, setProgress] = useState<Record<string, ProgressState>>({})
  const trackedIds = useRef<number[]>([])
  const presetById = useRef(new Map<number, ContentPreset>())
  const activeIdRef = useRef<number | null>(null)
  const enterCloseId = useRef<number | null>(null)
  const pendingFrames = useRef<number[]>([])
  const activeEntry = entries.find((entry) => entry.id === activeId)
  const activePreset = activeId === null ? preset : activePresetState
  const reduced = motion.reducedMotion === 'always'
  const transition = useMemo(
    () =>
      createTransitionConfig(
        activePreset,
        maskPreset,
        maskAnimation,
        contentAnimation,
        maskDuration,
        contentDuration,
        maskDamping,
        contentDamping,
        maskStiffness,
        contentStiffness,
      ),
    [
      contentAnimation,
      contentDamping,
      contentDuration,
      contentStiffness,
      maskAnimation,
      maskDamping,
      maskDuration,
      maskPreset,
      maskStiffness,
      activePreset,
    ],
  )

  const setActive = (id: number | null, selectedPreset?: ContentPreset) => {
    activeIdRef.current = id
    setActiveId(id)
    if (selectedPreset) setActivePresetState(selectedPreset)
  }

  useEffect(
    () => () => {
      pendingFrames.current.forEach(cancelAnimationFrame)
      trackedIds.current.forEach((id) => unmount(id))
      presetById.current.clear()
    },
    [unmount],
  )

  useEffect(() => {
    const entry = entries.find((candidate) => candidate.id === activeId)
    if (entry) {
      if (entry.phase === 'entering') setStatus('进入中')
      if (entry.phase === 'entered') setStatus('已进入')
      if (entry.phase === 'exiting') setStatus('退出中')
    } else if (activeId !== null) {
      presetById.current.delete(activeId)
      trackedIds.current = trackedIds.current.filter((id) => id !== activeId)
      setActive(null)
      setStatus((current) => (current === '退出中' ? '退出完成' : current))
    }
  }, [activeId, entries])

  const closeEntry = (id = activeIdRef.current) => {
    if (id === null || id === undefined) return
    update(id, { visible: false })
    setStatus('退出中')
  }
  const closeEntryRef = useRef<(id: number) => void>(() => undefined)
  closeEntryRef.current = (id) => closeEntry(id)
  const activeMask = useMemo(
    () =>
      activeId === null || maskPreset === 'none' ? undefined : (
        <OverlayMask
          tokenColor={token.colorPrimary}
          onPress={() => closeEntryRef.current(activeId)}
        />
      ),
    [activeId, maskPreset, token.colorPrimary],
  )
  const activeContent = useMemo(
    () =>
      activeId === null ? undefined : (
        <OverlayPreviewCard
          entryId={activeId}
          preset={activePreset}
          onClose={() => closeEntryRef.current(activeId)}
        />
      ),
    [activeId, activePreset],
  )

  useEffect(() => {
    if (!activeEntry) return
    update(activeEntry.id, {
      content: activeContent,
      mask: activeMask,
      transition,
    })
  }, [activeContent, activeEntry, activeMask, transition, update])

  const openEntry = (selectedPreset: ContentPreset = preset, forceNew = false) => {
    const existing = entries.find((entry) => entry.id === activeIdRef.current)
    if (!forceNew && existing?.phase === 'exiting') {
      update(existing.id, { visible: true })
      setActive(existing.id, presetById.current.get(existing.id) ?? preset)
      setStatus('正在重新打开')
      return existing.id
    }

    let id = 0
    const handleProgress: OverlayTransitionProgressListener = (channel, value, generation) => {
      setProgress((current) => {
        const key = `${id}:${channel}`
        const previous = current[key]
        if (previous && previous.generation > generation) return current
        return { ...current, [key]: { progress: value, generation } }
      })
      if (channel === 'content' && value >= 0.1 && enterCloseId.current === id) {
        enterCloseId.current = null
        closeEntry(id)
      }
    }
    const mask =
      maskPreset === 'none' ? undefined : (
        <OverlayMask tokenColor={token.colorPrimary} onPress={() => closeEntry(id)} />
      )
    id = mount({
      content: (
        <OverlayPreviewCard entryId={id} preset={selectedPreset} onClose={() => closeEntry(id)} />
      ),
      mask,
      backBehavior: 'dismiss',
      onBack: () => closeEntry(id),
      transition:
        selectedPreset === preset
          ? transition
          : createTransitionConfig(
              selectedPreset,
              maskPreset,
              maskAnimation,
              contentAnimation,
              maskDuration,
              contentDuration,
              maskDamping,
              contentDamping,
              maskStiffness,
              contentStiffness,
            ),
      onTransitionProgress: handleProgress,
    })
    update(id, {
      content: (
        <OverlayPreviewCard entryId={id} preset={selectedPreset} onClose={() => closeEntry(id)} />
      ),
    })
    trackedIds.current.push(id)
    presetById.current.set(id, selectedPreset)
    setActive(id, selectedPreset)
    setStatus('进入中')
    return id
  }

  const nextFrame = (callback: () => void) => {
    const frame = requestAnimationFrame(() => {
      pendingFrames.current = pendingFrames.current.filter((value) => value !== frame)
      callback()
    })
    pendingFrames.current.push(frame)
  }

  const closeThenReopen = () => {
    const id = activeIdRef.current
    if (id === null) return openEntry()
    closeEntry(id)
    nextFrame(() => {
      if (update(id, { visible: true })) setStatus('正在重新打开')
      else openEntry()
    })
  }

  const openThenClose = () => {
    const id = openEntry()
    enterCloseId.current = id
  }

  const runQuickSequence = () => {
    const id = openEntry()
    nextFrame(() => {
      closeEntry(id)
      nextFrame(() => {
        if (update(id, { visible: true })) setStatus('正在重新打开')
        else openEntry()
        nextFrame(() => closeEntry(id))
      })
    })
  }

  const addConcurrentEntry = () => {
    const current = activeIdRef.current
    const id = openEntry('slide-up', true)
    if (current !== null && id !== current) setActive(id)
  }

  const changePreset = (nextPreset: ContentPreset) => {
    setPreset(nextPreset)
    if (activeIdRef.current !== null) {
      presetById.current.set(activeIdRef.current, nextPreset)
      setActivePresetState(nextPreset)
    }
  }

  const progressValue = (channel: 'mask' | 'content') => {
    if (!activeEntry) return '—'
    const value = progress[`${activeEntry.id}:${channel}`]
    if (value?.generation === activeEntry.generation) return `${Math.round(value.progress * 100)}%`
    if (activeEntry.phase === 'entered') return '100%'
    if (activeEntry.phase === 'hidden') return '0%'
    return activeEntry.phase === 'exiting' ? 'running to 0%' : 'running to 100%'
  }

  return (
    <LabSection
      title="浮层过渡动画实验室"
      description="这些预览通过应用实际使用的浮层注册表、视图宿主和 MotionValue 过渡通道运行。"
    >
      <ChoiceControl
        label="内容动效预设"
        options={CONTENT_PRESETS}
        onChange={changePreset}
        testID="overlay-transition-preset"
        value={preset}
      />
      <ChoiceControl
        label="遮罩"
        options={MASK_PRESETS}
        onChange={setMaskPreset}
        testID="overlay-transition-mask"
        value={maskPreset}
      />
      <ChoiceControl
        label="遮罩动画"
        options={CHANNEL_ANIMATIONS}
        onChange={setMaskAnimation}
        testID="overlay-transition-mask-animation"
        value={maskAnimation}
      />
      <ChoiceControl
        label="内容动画"
        options={CHANNEL_ANIMATIONS}
        onChange={setContentAnimation}
        testID="overlay-transition-content-animation"
        value={contentAnimation}
      />
      <View style={styles.parameters}>
        <ParameterControl
          label="遮罩时长"
          min={120}
          max={600}
          step={60}
          suffix=" ms"
          value={maskDuration}
          onChange={setMaskDuration}
        />
        <ParameterControl
          label="内容时长"
          min={120}
          max={600}
          step={60}
          suffix=" ms"
          value={contentDuration}
          onChange={setContentDuration}
        />
        <ParameterControl
          label="遮罩阻尼 damping"
          min={12}
          max={36}
          step={2}
          value={maskDamping}
          onChange={setMaskDamping}
        />
        <ParameterControl
          label="内容阻尼 damping"
          min={12}
          max={36}
          step={2}
          value={contentDamping}
          onChange={setContentDamping}
        />
        <ParameterControl
          label="遮罩刚度 stiffness"
          min={160}
          max={400}
          step={40}
          value={maskStiffness}
          onChange={setMaskStiffness}
        />
        <ParameterControl
          label="内容刚度 stiffness"
          min={160}
          max={400}
          step={40}
          value={contentStiffness}
          onChange={setContentStiffness}
        />
      </View>
      <View style={styles.actions}>
        <Action label="已打开" onPress={() => openEntry()} testID="overlay-transition-open" />
        <Action label="关闭" onPress={() => closeEntry()} testID="overlay-transition-close" />
        <Action
          label="进入后关闭"
          onPress={openThenClose}
          testID="overlay-transition-enter-close"
        />
        <Action
          label="关闭后重新打开"
          onPress={closeThenReopen}
          testID="overlay-transition-reopen"
        />
        <Action label="快速序列" onPress={runQuickSequence} testID="overlay-transition-quick" />
        <Action
          label="添加并发浮层"
          onPress={addConcurrentEntry}
          testID="overlay-transition-add-layer"
        />
        <Action label="分发返回键" onPress={dispatchBack} testID="overlay-transition-back" />
        <Action
          label={reduced ? '减少动态效果：开启' : '减少动态效果：关闭'}
          onPress={() => setMotion({ ...motion, reducedMotion: reduced ? 'never' : 'always' })}
          testID="overlay-transition-reduced-motion"
        />
      </View>
      <View style={[styles.debug, { borderColor: token.colorBorder }]}>
        <DebugRow label="条目 ID" value={activeEntry ? String(activeEntry.id) : '—'} />
        <DebugRow
          label="呈现阶段"
          testID="overlay-transition-debug-presentation-phase"
          value={activeEntry?.phase ?? '已隐藏'}
        />
        <DebugRow
          label="遮罩进度"
          testID="overlay-transition-debug-mask-progress"
          value={!activeEntry?.mask ? '未挂载' : progressValue('mask')}
        />
        <DebugRow label="内容进度" value={progressValue('content')} />
        <DebugRow label="动画类型" value={`${maskAnimation} / ${contentAnimation}`} />
        <DebugRow label="动画代数" value={String(activeEntry?.generation ?? '—')} />
        <DebugRow label="完成状态" value={status} />
        <DebugRow
          label="浮层条目数"
          testID="overlay-transition-debug-registry-entry-count"
          value={String(entries.length)}
        />
      </View>
      <View style={styles.entryList} testID="overlay-transition-entry-list">
        {entries.map((entry) => (
          <Text key={entry.id} style={[styles.entryText, { color: token.colorMuted }]}>
            条目 {entry.id}：{entry.phase}（第 {entry.generation} 代）
          </Text>
        ))}
      </View>
      {activeEntry?.phase === 'exiting' ? (
        <Text
          style={[styles.hint, { color: token.colorMuted }]}
          testID="overlay-transition-exit-hint"
        >
          退出中的条目会保留在注册表中，并在所有动画通道完成前保留其键值。
        </Text>
      ) : null}
    </LabSection>
  )
}

function OverlayMask({ tokenColor, onPress }: { tokenColor: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityLabel="关闭浮层"
      accessibilityRole="button"
      onPress={onPress}
      style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15, 23, 42, 0.55)' }]}
      testID="overlay-transition-mask-layer"
    >
      <View style={[styles.maskAccent, { backgroundColor: tokenColor }]} />
    </Pressable>
  )
}

function OverlayPreviewCard({
  entryId,
  preset,
  onClose,
}: {
  entryId: number
  preset: ContentPreset
  onClose: () => void
}) {
  const { semantic: token } = useTsukiTheme()
  return (
    <View
      pointerEvents="box-none"
      style={styles.previewLayer}
      testID={`overlay-transition-entry-${entryId}`}
    >
      <View style={[styles.card, { backgroundColor: token.colorSurface }]}>
        <Text style={[styles.cardTitle, { color: token.colorForeground }]}>浮层 {entryId}</Text>
        <Text style={{ color: token.colorMuted }}>内容动效预设：{preset}</Text>
        <Action
          label="关闭卡片"
          onPress={onClose}
          testID={`overlay-transition-card-close-${entryId}`}
        />
      </View>
    </View>
  )
}

function DebugRow({
  label,
  value,
  testID,
}: {
  label: string
  value: OverlayPhase | string
  testID?: string
}) {
  return (
    <View style={styles.debugRow}>
      <Text style={styles.debugLabel}>{label}</Text>
      <Text
        selectable
        style={styles.debugValue}
        testID={testID ?? `overlay-transition-debug-${label.toLowerCase().replaceAll(' ', '-')}`}
      >
        {value}
      </Text>
    </View>
  )
}

function Action({
  label,
  onPress,
  testID,
}: {
  label: string
  onPress: () => void
  testID: string
}) {
  const { semantic: token } = useTsukiTheme()
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.action, { backgroundColor: token.colorPrimary }]}
      testID={testID}
    >
      <Text style={[styles.actionLabel, { color: token.colorPrimaryForeground }]}>{label}</Text>
    </Pressable>
  )
}

function createTransitionConfig(
  contentPreset: ContentPreset,
  maskPreset: (typeof MASK_PRESETS)[number]['value'],
  maskAnimation: ChannelAnimation,
  contentAnimation: ChannelAnimation,
  maskDuration: number,
  contentDuration: number,
  maskDamping: number,
  contentDamping: number,
  maskStiffness: number,
  contentStiffness: number,
): OverlayTransitionConfig {
  const toAnimation = (
    type: ChannelAnimation,
    duration: number,
    damping: number,
    stiffness: number,
  ) =>
    type === 'spring'
      ? { type: 'spring' as const, damping, stiffness }
      : { type: 'timing' as const, duration }

  return {
    mask:
      maskPreset === 'none'
        ? undefined
        : {
            preset: 'fade',
            animation: toAnimation(maskAnimation, maskDuration, maskDamping, maskStiffness),
          },
    content: {
      preset: contentPreset,
      animation: toAnimation(contentAnimation, contentDuration, contentDamping, contentStiffness),
    },
  }
}

const styles = StyleSheet.create({
  parameters: { gap: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  actionLabel: { fontSize: 12, fontWeight: '600' },
  debug: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 10, gap: 3 },
  debugRow: { minHeight: 22, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  debugLabel: { fontSize: 12, fontWeight: '500' },
  debugValue: { flexShrink: 1, textAlign: 'right', fontSize: 12, fontVariant: ['tabular-nums'] },
  entryList: { gap: 3 },
  entryText: { fontSize: 12, lineHeight: 17 },
  hint: { fontSize: 12, lineHeight: 18 },
  previewLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '82%',
    maxWidth: 360,
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
    borderRadius: 20,
    boxShadow: '0 16px 40px rgba(15, 23, 42, 0.28)',
  },
  cardTitle: { fontSize: 19, fontWeight: '700' },
  maskAccent: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, opacity: 0.8 },
})
