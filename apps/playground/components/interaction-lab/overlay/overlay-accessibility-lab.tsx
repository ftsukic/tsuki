import { createRef, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { OverlayController, OverlayHandle } from '@tsuki-v2/overlay/controller'
import { OverlayPortal } from '@tsuki-v2/overlay/overlay-portal'
import type { OverlayAccessibilityMode } from '@tsuki-v2/overlay/types'
import { getOverlayAccessibilityBoundaryIndex } from '@tsuki-v2/overlay/accessibility/isolation'
import { useOverlayController } from "@tsuki-v2/overlay/useOverlayController"
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'
import { useTsukiTheme, Text } from '@ftsukic/tsuki'
import { LabSection } from '../common/lab-screen'

type EntryTargets = {
  initial: RefObject<View | null>
}

type AccessibilityTransition = NonNullable<Parameters<OverlayController['open']>[0]['transition']>

function createViewRef() {
  return createRef<View>()
}

export function OverlayAccessibilityLab() {
  const [mode, setMode] = useState<OverlayAccessibilityMode>('modal')
  const [initialTargetEnabled, setInitialTargetEnabled] = useState(true)
  const [instantTransitions, setInstantTransitions] = useState(false)
  const [declarativeDepth, setDeclarativeDepth] = useState(0)
  const [imperativeOwnerMounted, setImperativeOwnerMounted] = useState(true)
  const [backgroundActivationCount, setBackgroundActivationCount] = useState(0)
  const [modalActivationCount, setModalActivationCount] = useState(0)
  const portalInitialTargetOne = useRef<View>(null)
  const portalInitialTargetTwo = useRef<View>(null)
  const portalTargets: EntryTargets[] = [
    { initial: portalInitialTargetOne },
    { initial: portalInitialTargetTwo },
  ]
  const returnFocusRef = useRef<View>(null)
  const { semantic: token } = useTsukiTheme()
  const transition = useMemo(
    () => ({
      mask: { preset: 'fade' as const, animation: { type: 'timing' as const, duration: 220 } },
      content: {
        preset: 'scale-fade' as const,
        animation: { type: 'timing' as const, duration: instantTransitions ? 0 : 320 },
      },
    }),
    [instantTransitions],
  )

  const accessibilityFor = (target: RefObject<View | null>) => ({
    mode,
    initialFocusRef: initialTargetEnabled ? target : undefined,
    returnFocusRef,
  })

  const reopenPortalDuringExit = () => {
    setDeclarativeDepth(0)
    requestAnimationFrame(() => setDeclarativeDepth(1))
  }

  return (
    <LabSection
      title="无障碍运行时"
      description="Portal 和 Controller 条目的模态隔离与焦点请求由同一个根节点浮层注册表管理。"
    >
      <View style={styles.actions}>
        <Action
          label={mode === 'modal' ? '模式：模态' : '模式：非模态'}
          onPress={() => setMode((current) => (current === 'modal' ? 'non-modal' : 'modal'))}
          testID="overlay-accessibility-mode"
        />
        <Action
          label={initialTargetEnabled ? '初始焦点：指定目标' : '初始焦点：容器兜底'}
          onPress={() => setInitialTargetEnabled((current) => !current)}
          testID="overlay-accessibility-initial-target"
        />
        <Action
          label={instantTransitions ? '过渡动画：立即完成' : '过渡动画：播放动画'}
          onPress={() => setInstantTransitions((current) => !current)}
          testID="overlay-accessibility-reduced-motion"
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => setDeclarativeDepth((current) => (current === 0 ? 1 : 0))}
          ref={returnFocusRef}
          style={[styles.action, { backgroundColor: token.colorPrimary }]}
          testID="overlay-accessibility-open-declarative"
        >
          <Text style={[styles.actionLabel, { color: token.colorPrimaryForeground }]}>
            {declarativeDepth === 0 ? '已打开 声明式' : '关闭 声明式'}
          </Text>
        </Pressable>
        <Action
          label="打开第二个 Portal"
          onPress={() => setDeclarativeDepth(2)}
          testID="overlay-accessibility-open-second-portal"
        />
        <Action
          label="关闭并重新打开 Portal"
          onPress={reopenPortalDuringExit}
          testID="overlay-accessibility-portal-reopen"
        />
        <Action
          label={imperativeOwnerMounted ? '卸载控制器所有者' : '挂载控制器所有者'}
          onPress={() => setImperativeOwnerMounted((current) => !current)}
          testID="overlay-accessibility-owner-toggle"
        />
        <DispatchBackAction />
      </View>

      <Pressable
        accessibilityLabel="浮层后方的页面操作按钮"
        accessibilityRole="button"
        onPress={() => setBackgroundActivationCount((count) => count + 1)}
        style={[styles.pageAction, { borderColor: token.colorBorder }]}
        testID="overlay-accessibility-page-action"
      >
        <Text style={{ color: token.colorForeground }}>
          页面背景操作次数：{backgroundActivationCount}
        </Text>
      </Pressable>

      <AccessibilityDiagnostics
        backgroundActivationCount={backgroundActivationCount}
        initialTargetEnabled={initialTargetEnabled}
        modalActivationCount={modalActivationCount}
      />

      <OverlayPortal
        accessibility={accessibilityFor(portalTargets[0].initial)}
        backBehavior="dismiss"
        onBack={() => setDeclarativeDepth(0)}
        transition={transition}
        visible={declarativeDepth >= 1}
      >
        <AccessibilityCard
          initialRef={portalTargets[0].initial}
          layer={1}
          modalActivationCount={modalActivationCount}
          onModalActivate={() => setModalActivationCount((count) => count + 1)}
          onClose={() => setDeclarativeDepth(0)}
          onOpenNext={() => setDeclarativeDepth(2)}
        />
      </OverlayPortal>
      <OverlayPortal
        accessibility={accessibilityFor(portalTargets[1].initial)}
        backBehavior="dismiss"
        onBack={() => setDeclarativeDepth(1)}
        transition={transition}
        visible={declarativeDepth >= 2}
      >
        <AccessibilityCard
          initialRef={portalTargets[1].initial}
          layer={2}
          modalActivationCount={modalActivationCount}
          onModalActivate={() => setModalActivationCount((count) => count + 1)}
          onClose={() => setDeclarativeDepth(1)}
        />
      </OverlayPortal>

      {imperativeOwnerMounted ? (
        <ImperativeAccessibilityOwner
          accessibilityFor={accessibilityFor}
          initialTargetEnabled={initialTargetEnabled}
          modalActivationCount={modalActivationCount}
          mode={mode}
          onModalActivate={() => setModalActivationCount((count) => count + 1)}
          returnFocusRef={returnFocusRef}
          transition={transition}
        />
      ) : null}
    </LabSection>
  )
}

function ImperativeAccessibilityOwner({
  accessibilityFor,
  initialTargetEnabled,
  modalActivationCount,
  mode,
  onModalActivate,
  returnFocusRef,
  transition,
}: {
  accessibilityFor: (target: RefObject<View | null>) => {
    mode: OverlayAccessibilityMode
    initialFocusRef?: RefObject<View | null>
    returnFocusRef: RefObject<View | null>
  }
  initialTargetEnabled: boolean
  modalActivationCount: number
  mode: OverlayAccessibilityMode
  onModalActivate: () => void
  returnFocusRef: RefObject<View | null>
  transition: AccessibilityTransition
}) {
  const controller = useOverlayController()
  const [handles, setHandles] = useState<OverlayHandle[]>([])
  const handlesRef = useRef(handles)
  handlesRef.current = handles

  const openEntry = (closeDuringEnter = false) => {
    const layer = handlesRef.current.length + 1
    const targetRef = createViewRef()
    let handle: OverlayHandle
    const openOptions = {
      accessibility: accessibilityFor(targetRef),
      backBehavior: 'dismiss' as const,
      content: (
        <AccessibilityCard
          initialRef={targetRef}
          layer={layer}
          modalActivationCount={modalActivationCount}
          onModalActivate={onModalActivate}
          onClose={() => handle.close()}
          onOpenNext={() => openEntry()}
        />
      ),
      onBack: () => handle.close(),
      transition,
    }
    handle = controller.open(openOptions)
    const next = [...handlesRef.current, handle]
    handlesRef.current = next
    setHandles(next)
    if (closeDuringEnter) handle.close()
  }

  const latestHandle = handlesRef.current.at(-1)
  const updateAccessibility = () => {
    if (!latestHandle) return
    const targetRef = createViewRef()
    latestHandle.update({
      accessibility: {
        mode,
        initialFocusRef: initialTargetEnabled ? targetRef : undefined,
        returnFocusRef,
      },
    })
  }

  return (
    <View style={styles.actions}>
      <Action
        label="打开命令式浮层"
        onPress={() => openEntry()}
        testID="overlay-accessibility-open-imperative"
      />
      <Action
        label="打开后关闭"
        onPress={() => openEntry(true)}
        testID="overlay-accessibility-close-during-enter"
      />
      <Action
        label="更新最新无障碍条目"
        onPress={updateAccessibility}
        testID="overlay-accessibility-update"
      />
      <Action
        label="关闭最新条目"
        onPress={() => latestHandle?.close()}
        testID="overlay-accessibility-close-imperative"
      />
      <Action
        label={`命令式控制器数量：${handles.length}`}
        onPress={() => undefined}
        testID="overlay-accessibility-handle-count"
      />
    </View>
  )
}

function AccessibilityCard({
  initialRef,
  layer,
  modalActivationCount,
  onModalActivate,
  onClose,
  onOpenNext,
}: {
  initialRef: RefObject<View | null>
  layer: number
  modalActivationCount: number
  onModalActivate: () => void
  onClose: () => void
  onOpenNext?: () => void
}) {
  const { semantic: token } = useTsukiTheme()
  return (
    <View style={styles.contentLayer}>
      <View style={[styles.card, { backgroundColor: token.colorSurface }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: token.colorForeground }]}>
          无障碍模态层 {layer}
        </Text>
        <Pressable
          accessibilityLabel={`第 ${layer} 层的初始焦点目标`}
          accessibilityRole="button"
          onPress={() => undefined}
          ref={initialRef}
          style={[styles.cardAction, { backgroundColor: token.colorPrimary }]}
          testID={`overlay-accessibility-initial-${layer}`}
        >
          <Text style={[styles.actionLabel, { color: token.colorPrimaryForeground }]}>
            初始焦点目标
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="模态层操作测试按钮"
          accessibilityRole="button"
          onPress={onModalActivate}
          style={[styles.cardAction, { backgroundColor: token.colorPrimary }]}
          testID={`overlay-accessibility-action-${layer}`}
        >
          <Text style={[styles.actionLabel, { color: token.colorPrimaryForeground }]}>
            模态层操作测试按钮
          </Text>
        </Pressable>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.activationCount, { color: token.colorForeground }]}
        >
          模态层操作次数：{modalActivationCount}
        </Text>
        {onOpenNext ? (
          <Action
            label="打开嵌套模态层"
            onPress={onOpenNext}
            testID={`overlay-accessibility-nested-${layer}`}
          />
        ) : null}
        <Action
          label="关闭模态层"
          onPress={onClose}
          testID={`overlay-accessibility-close-${layer}`}
        />
      </View>
    </View>
  )
}

function DiagnosticRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.diagnosticRow}>
      <Text style={styles.diagnosticLabel}>{label}</Text>
      <Text style={styles.diagnosticValue} testID={`overlay-accessibility-debug-${label}`}>
        {value}
      </Text>
    </View>
  )
}

function AccessibilityDiagnostics({
  backgroundActivationCount,
  initialTargetEnabled,
  modalActivationCount,
}: {
  backgroundActivationCount: number
  initialTargetEnabled: boolean
  modalActivationCount: number
}) {
  const { entries } = useOverlayRuntime()
  const boundaryIndex = getOverlayAccessibilityBoundaryIndex(entries)
  const activeModal = boundaryIndex === -1 ? null : entries[boundaryIndex]

  return (
    <View style={styles.diagnostics} testID="overlay-accessibility-diagnostics">
      <DiagnosticRow label="浮层条目数" value={String(entries.length)} />
      <DiagnosticRow
        label="页面背景操作次数"
        value={String(backgroundActivationCount)}
      />
      <DiagnosticRow label="模态层操作次数" value={String(modalActivationCount)} />
      <DiagnosticRow
        label="当前模态层 ID"
        value={activeModal ? String(activeModal.id) : 'none'}
      />
      <DiagnosticRow label="页面隔离" value={activeModal ? '已启用' : '未启用'} />
      <DiagnosticRow
        label="初始焦点目标"
        value={
          !activeModal
            ? '无'
            : initialTargetEnabled && activeModal.accessibility.initialFocusRef?.current
              ? '已关联指定目标'
              : '回退到容器'
        }
      />
      <DiagnosticRow
        label="返回焦点目标"
        value={activeModal?.accessibility.returnFocusRef?.current ? '已关联触发按钮' : '无'}
      />
      {entries.map((entry) => (
        <DiagnosticRow
          key={entry.id}
          label={`条目 ${entry.id}`}
          value={`${entry.accessibility.mode} · ${entry.phase} · 第 ${entry.generation} 代`}
        />
      ))}
    </View>
  )
}

function DispatchBackAction() {
  const { registry } = useOverlayRuntime()
  return (
    <Action
      label="分发返回键"
      onPress={() => registry.dispatchBack()}
      testID="overlay-accessibility-dispatch-back"
    />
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

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  actionLabel: { fontSize: 13, fontWeight: '600' },
  activationCount: { alignSelf: 'flex-start', fontSize: 12, fontVariant: ['tabular-nums'] },
  pageAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1 },
  diagnostics: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 10, gap: 3 },
  diagnosticRow: { minHeight: 22, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  diagnosticLabel: { fontSize: 12, fontWeight: '500' },
  diagnosticValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  contentLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '86%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: 20,
  },
  title: { fontSize: 19, fontWeight: '700' },
  cardAction: {
    minHeight: 42,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
})
