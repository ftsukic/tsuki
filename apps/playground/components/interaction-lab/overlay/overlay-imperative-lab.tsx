import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { ConfigProvider } from '@tsuki-v2/theme/config-provider'
import { OverlayPortal } from '@tsuki-v2/overlay/overlay-portal'
import { OverlayThemeScopeContext } from '@tsuki-v2/overlay/context'
import type { OverlayController, OverlayHandle } from '@tsuki-v2/overlay/controller'
import type { OverlayPhase } from '@tsuki-v2/overlay/types'
import type { OverlayTransitionConfig } from '@tsuki-v2/overlay/transition/types'
import { useOverlayController } from "@tsuki-v2/overlay/useOverlayController"
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'
import { useTsukiTheme, Text } from '@ftsukic/tsuki'
import { useDemoTheme } from '../../demo-provider'
import { LabSection } from '../common/lab-screen'

type ThemeTone = 'blue' | 'rose'
type AnimationType = 'timing' | 'spring'

export function OverlayImperativeLab() {
  const [tone, setTone] = useState<ThemeTone>('blue')
  return (
    <ConfigProvider theme={{ semantic: { colorPrimary: tone === 'blue' ? '#2563eb' : '#e11d48' } }}>
      <ImperativeLabContent tone={tone} setTone={setTone} />
    </ConfigProvider>
  )
}

function ImperativeLabContent({
  tone,
  setTone,
}: {
  tone: ThemeTone
  setTone: (tone: ThemeTone) => void
}) {
  const { dark, setMode } = useDemoTheme()
  const [ownerMounted, setOwnerMounted] = useState(true)
  const [declarativeVisible, setDeclarativeVisible] = useState(false)
  const [maskEnabled, setMaskEnabled] = useState(true)
  const [animationType, setAnimationType] = useState<AnimationType>('timing')
  const [duration, setDuration] = useState(260)
  const [revision, setRevision] = useState(0)
  const [status, setStatus] = useState('就绪')
  const [handles, setHandles] = useState<OverlayHandle[]>([])
  const handlesRef = useRef(handles)
  const controllersRef = useRef<{
    current: OverlayController
    root: OverlayController
    other?: OverlayController
  } | null>(null)
  const orderRef = useRef(0)
  const orderByIdRef = useRef(new Map<number, number>())
  const revisionRef = useRef(revision)
  handlesRef.current = handles
  revisionRef.current = revision

  const transition = useMemo(
    () => createTransition(animationType, duration, maskEnabled),
    [animationType, duration, maskEnabled],
  )

  const pruneHandles = useCallback((activeIds: readonly number[]) => {
    const active = new Set(activeIds)
    setHandles((current) => {
      const next = current.filter((handle) => active.has(handle.id))
      if (next.length === current.length) return current
      for (const id of orderByIdRef.current.keys()) {
        if (!active.has(id)) orderByIdRef.current.delete(id)
      }
      handlesRef.current = next
      return next
    })
  }, [])

  const captureControllers = (current: OverlayController, root: OverlayController) => {
    controllersRef.current = { current, root, other: controllersRef.current?.other }
  }
  const captureOtherController = (other: OverlayController) => {
    if (!controllersRef.current) return
    controllersRef.current = { ...controllersRef.current, other }
  }

  const updateHandle = (handle: OverlayHandle, nextRevision: number) => {
    const content = (
      <ImperativeCard
        order={orderByIdRef.current.get(handle.id) ?? 0}
        revision={nextRevision}
        onUpdate={() => updateFromCard(handle)}
        onClose={() => handle.close()}
      />
    )
    const mask = maskEnabled ? <ImperativeMask onPress={() => handle.close()} /> : undefined
    return handle.update({ content, mask, transition })
  }

  const openEntry = (scope: 'current' | 'root' | 'other' = 'current', closeImmediately = false) => {
    const controller = controllersRef.current?.[scope]
    if (!controller) {
    setStatus('控制器所有者已卸载')
      return
    }

    const order = ++orderRef.current
    let handle: OverlayHandle
    try {
      handle = controller.open({
        content: (
          <ImperativeCard
            order={order}
            revision={revision}
            onUpdate={() => updateFromCard(handle)}
            onClose={() => handle.close()}
          />
        ),
        mask: maskEnabled ? <ImperativeMask onPress={() => handle.close()} /> : undefined,
        transition,
        backBehavior: 'dismiss',
        onBack: () => handle.close(),
      })
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '打开失败')
      return
    }

    handlesRef.current = [...handlesRef.current, handle]
    orderByIdRef.current.set(handle.id, order)
    setHandles(handlesRef.current)
    const ownerLabel = scope === 'root' ? '根节点' : scope === 'other' ? '其他所有者' : '当前'
    setStatus(`${ownerLabel}控制器已打开条目 ${handle.id}`)
    if (closeImmediately) {
      setStatus(`条目 ${handle.id} 进入时关闭，结果：${String(handle.close())}`)
    }
  }

  const latestHandle = () => handlesRef.current.at(-1)
  const incrementRevision = () => {
    const nextRevision = revisionRef.current + 1
    revisionRef.current = nextRevision
    setRevision(nextRevision)
    return nextRevision
  }
  const updateFromCard = (handle: OverlayHandle) => {
    const nextRevision = incrementRevision()
    setStatus(`更新结果：${String(updateHandle(handle, nextRevision))}`)
  }
  const closeLatest = () => {
    const handle = latestHandle()
    setStatus(handle ? `关闭结果：${String(handle.close())}` : '没有可关闭的条目')
  }
  const updateLatest = () => {
    const handle = latestHandle()
    if (!handle) {
      setStatus('没有可更新的条目')
      return
    }
    const nextRevision = incrementRevision()
    setStatus(`更新结果：${String(updateHandle(handle, nextRevision))}`)
  }
  const updateClosing = () => {
    const handle = latestHandle()
    if (!handle) {
      setStatus('没有可更新的条目')
      return
    }
    const nextRevision = incrementRevision()
    setStatus(`关闭过程中的更新结果：${String(updateHandle(handle, nextRevision))}`)
  }
  const closeAll = () => {
    const results = handlesRef.current.map((handle) => handle.close())
    setStatus(`已关闭 ${results.filter(Boolean).length} 个条目，开始退出动画`)
  }

  const toggleMask = () => {
    const nextMaskEnabled = !maskEnabled
    const nextTransition = createTransition(animationType, duration, nextMaskEnabled)
    setMaskEnabled(nextMaskEnabled)
    const updated = handlesRef.current.filter((handle) =>
      handle.update({
        mask: nextMaskEnabled ? <ImperativeMask onPress={() => handle.close()} /> : undefined,
        transition: nextTransition,
      }),
    ).length
    setStatus(`${updated} 个条目已${nextMaskEnabled ? '开启' : '移除'}遮罩`)
  }

  const toggleAnimation = () => {
    const nextType: AnimationType = animationType === 'timing' ? 'spring' : 'timing'
    const nextTransition = createTransition(nextType, duration, maskEnabled)
    setAnimationType(nextType)
    const updated = handlesRef.current.filter((handle) =>
      handle.update({ transition: nextTransition }),
    ).length
    setStatus(`${updated} 个条目已应用 ${nextType} 过渡动画`)
  }

  const adjustDuration = () => {
    const nextDuration = duration === 260 ? 480 : 260
    setDuration(nextDuration)
    const updated = handlesRef.current.filter((handle) =>
      handle.update({ transition: createTransition(animationType, nextDuration, maskEnabled) }),
    ).length
    setStatus(`${updated} 个条目已应用 ${nextDuration} ms 过渡动画`)
  }

  return (
    <>
      <LabSection
        title="命令式控制器"
        description="每个控制器句柄都在根节点注册表中拥有条目。更新时会保留 ID 和顺序；关闭时会等待遮罩与内容过渡完成。"
      >
        <View style={styles.actions}>
          <Action
            label="打开当前主题"
            onPress={() => openEntry()}
            testID="overlay-imperative-open"
          />
          <Action
            label="打开根节点主题"
            onPress={() => openEntry('root')}
            testID="overlay-imperative-open-root"
          />
          <Action
            label="打开其他所有者的条目"
            onPress={() => openEntry('other')}
            testID="overlay-imperative-open-other-owner"
          />
          <Action
            label="再打开一个条目"
            onPress={() => openEntry()}
            testID="overlay-imperative-open-second"
          />
          <Action
            label="进入时打开并关闭"
            onPress={() => openEntry('current', true)}
            testID="overlay-imperative-enter-close"
          />
          <Action label="更新最新条目" onPress={updateLatest} testID="overlay-imperative-update" />
          <Action label="关闭最新条目" onPress={closeLatest} testID="overlay-imperative-close" />
          <Action
            label="再次关闭最新条目"
            onPress={closeLatest}
            testID="overlay-imperative-close-again"
          />
          <Action
            label="关闭时更新"
            onPress={updateClosing}
            testID="overlay-imperative-update-closing"
          />
          <Action label="全部关闭" onPress={closeAll} testID="overlay-imperative-close-all" />
          <Action
            label={maskEnabled ? '移除遮罩' : '添加遮罩'}
            onPress={toggleMask}
            testID="overlay-imperative-mask"
          />
          <Action
            label={`动画：${animationType}`}
            onPress={toggleAnimation}
            testID="overlay-imperative-animation"
          />
          <Action
            label={`时长：${duration} ms`}
            onPress={adjustDuration}
            testID="overlay-imperative-duration"
          />
          <Action
            label={tone === 'blue' ? '嵌套主题：蓝色 → 玫红' : '嵌套主题：玫红 → 蓝色'}
            onPress={() => setTone(tone === 'blue' ? 'rose' : 'blue')}
            testID="overlay-imperative-nested-theme"
          />
          <Action
            label={`根主题：${dark ? '深色' : '浅色'} → ${dark ? '浅色' : '深色'}`}
            onPress={() => setMode(dark ? 'light' : 'dark')}
            testID="overlay-imperative-root-theme"
          />
          <Action
            label={declarativeVisible ? '隐藏声明式 Portal' : '显示声明式 Portal'}
            onPress={() => setDeclarativeVisible((current) => !current)}
            testID="overlay-imperative-declarative-toggle"
          />
          <Action
            label={ownerMounted ? '卸载控制器所有者' : '挂载控制器所有者'}
            onPress={() => setOwnerMounted((current) => !current)}
            testID="overlay-imperative-owner-toggle"
          />
        </View>
        {ownerMounted ? <ControllerOwnerCapture onControllers={captureControllers} /> : null}
        <OtherControllerOwnerCapture onController={captureOtherController} />
        <Text selectable testID="overlay-imperative-status">
          {status}
        </Text>
        <Text selectable testID="overlay-imperative-handle-count">
          已拥有的控制器句柄：{handles.length}
        </Text>
        <OverlayPortal
          backBehavior="dismiss"
          mask={
            declarativeVisible ? (
              <ImperativeMask onPress={() => setDeclarativeVisible(false)} />
            ) : undefined
          }
          onBack={() => setDeclarativeVisible(false)}
          transition={transition}
          visible={declarativeVisible}
        >
          <ImperativeCard
            order={0}
            revision={0}
            title="声明式 Portal"
            onClose={() => setDeclarativeVisible(false)}
          />
        </OverlayPortal>
      </LabSection>

      <ImperativeEntryObserver onEntryIdsChange={pruneHandles} />
      <ImperativeRuntimePanel
        animationType={animationType}
        duration={duration}
        maskEnabled={maskEnabled}
        status={status}
      />
    </>
  )
}

function ControllerOwnerCapture({
  onControllers,
}: {
  onControllers: (current: OverlayController, root: OverlayController) => void
}) {
  const current = useOverlayController()
  const root = useOverlayController('root')
  onControllers(current, root)
  return null
}

function OtherControllerOwnerCapture({
  onController,
}: {
  onController: (controller: OverlayController) => void
}) {
  onController(useOverlayController())
  return null
}

function ImperativeEntryObserver({
  onEntryIdsChange,
}: {
  onEntryIdsChange: (entryIds: readonly number[]) => void
}) {
  const { entries } = useOverlayRuntime()
  useEffect(() => {
    onEntryIdsChange(entries.map((entry) => entry.id))
  }, [entries, onEntryIdsChange])
  return null
}

function ImperativeRuntimePanel({
  animationType,
  duration,
  maskEnabled,
  status,
}: {
  animationType: AnimationType
  duration: number
  maskEnabled: boolean
  status: string
}) {
  const { semantic: token } = useTsukiTheme()
  const theme = useTsukiTheme()
  const rootTheme = useContextRootTheme()
  const { entries, hostEnabled } = useOverlayRuntime()
  const details = entries.length
    ? entries
        .map(
          (entry) =>
            `${entry.id}:${entry.phase}:${entry.generation}:${entry.theme.scheme}/${entry.theme.semantic.colorPrimary}`,
        )
        .join(' · ')
    : 'none'

  return (
    <LabSection
      title="命令式运行时"
      description="共享根节点浮层注册表和视图宿主的实时状态。"
    >
      <View style={[styles.debug, { borderColor: token.colorBorder }]}>
        <DebugRow label="条目 ID" value={entries.map((entry) => entry.id).join(', ') || '—'} />
        <DebugRow
          label="浮层条目数"
          testID="overlay-imperative-debug-registry-entry-count"
          value={String(entries.length)}
        />
        <DebugRow
          label="阶段 / 代数 / 主题"
          testID="overlay-imperative-debug-phase-/-generation-/-theme"
          value={details}
        />
        <DebugRow
          label="当前主题"
          value={`${theme.scheme} / ${theme.semantic.colorPrimary}`}
        />
        <DebugRow
          label="根节点主题"
          value={`${rootTheme.scheme} / ${rootTheme.semantic.colorPrimary}`}
        />
        <DebugRow label="过渡动画" value={`${animationType} / ${duration} ms`} />
        <DebugRow label="遮罩" value={maskEnabled ? '已开启' : '已关闭'} />
        <DebugRow label="视图宿主数量" value={hostEnabled ? '1' : '0'} />
        <DebugRow label="最近操作" value={status} />
      </View>
    </LabSection>
  )
}

function useContextRootTheme() {
  const themeContext = useContext(OverlayThemeScopeContext)
  if (!themeContext) {
    throw new Error('浮层命令式实验必须在根 TsukiProvider 内使用。')
  }
  return themeContext.rootTheme
}

function ImperativeCard({
  order,
  revision,
  title,
  onUpdate,
  onClose,
}: {
  order: number
  revision: number
  title?: string
  onUpdate?: () => void
  onClose: () => void
}) {
  const theme = useTsukiTheme()
  return (
    <View
      pointerEvents="box-none"
      style={styles.contentLayer}
      testID={`overlay-imperative-entry-${order}`}
    >
      <View style={[styles.card, { backgroundColor: theme.semantic.colorSurface }]}>
        <Text style={[styles.cardTitle, { color: theme.semantic.colorForeground }]}>
          {title ?? `命令式条目 ${order}`}
        </Text>
        <Text style={{ color: theme.semantic.colorForeground }}>内容版本：{revision}</Text>
        <Text style={{ color: theme.semantic.colorForeground }}>
          主题：{theme.scheme} / {theme.semantic.colorPrimary}
        </Text>
        {onUpdate ? (
          <Action
            label="更新此条目"
            onPress={onUpdate}
            testID={`overlay-imperative-card-update-${order}`}
          />
        ) : null}
        <Action
          label="关闭此条目"
          onPress={onClose}
          testID={`overlay-imperative-card-close-${order}`}
        />
      </View>
    </View>
  )
}

function ImperativeMask({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityLabel="关闭命令式浮层"
      accessibilityRole="button"
      onPress={onPress}
      style={styles.mask}
      testID="overlay-imperative-mask-layer"
    />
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
        testID={testID ?? `overlay-imperative-debug-${label.toLowerCase().replaceAll(' ', '-')}`}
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

function createTransition(
  type: AnimationType,
  duration: number,
  maskEnabled: boolean,
): OverlayTransitionConfig {
  const animation =
    type === 'spring'
      ? { type: 'spring' as const, damping: 24, stiffness: 260 }
      : { type: 'timing' as const, duration }
  return {
    mask: maskEnabled ? { preset: 'fade', animation } : undefined,
    content: { preset: 'scale-fade', animation },
  }
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  actionLabel: { fontSize: 12, fontWeight: '600' },
  debug: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 10, gap: 3 },
  debugRow: { minHeight: 22, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  debugLabel: { fontSize: 12, fontWeight: '500' },
  debugValue: { flexShrink: 1, textAlign: 'right', fontSize: 12, fontVariant: ['tabular-nums'] },
  contentLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 80,
  },
  card: {
    width: '84%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: 20,
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.24)',
  },
  cardTitle: { fontSize: 19, fontWeight: '700' },
  mask: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15, 23, 42, 0.52)' },
})
