import { useEffect, useRef, useState } from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import { Text } from '@ftsukic/tsuki'
import { LabSection } from '@/components/interaction-lab/common/lab-screen'
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'
import type { OverlayBackBehavior } from '@tsuki-v2/overlay/types'

export function OverlayBackLab() {
  const { entries, mount, unmount, backResult } = useOverlayRuntime()
  const [ids, setIds] = useState<number[]>([])
  const idsRef = useRef(ids)
  idsRef.current = ids

  useEffect(
    () => () => {
      idsRef.current.forEach((id) => unmount(id))
    },
    [unmount],
  )

  const removeLayer = (id: number) => {
    unmount(id)
    setIds((current) => current.filter((entryId) => entryId !== id))
  }

  const addLayer = (backBehavior: OverlayBackBehavior) => {
    let id = 0
    id = mount({
      content: <BackLayer behavior={backBehavior} onClose={() => removeLayer(id)} />,
      backBehavior,
      onBack:
        backBehavior === 'dismiss'
          ? () => {
              removeLayer(id)
            }
          : undefined,
    })
    setIds((current) => [...current, id])
  }

  const addPair = (topBehavior: OverlayBackBehavior) => {
    addLayer('dismiss')
    addLayer(topBehavior)
  }

  return (
    <LabSection
      title="视图宿主返回键分发"
      description="按下返回键时只处理最上层可见条目。透传行为会直接交还导航处理，不会继续检查下层条目。"
    >
      <View style={styles.actions}>
        <Action
          label="添加关闭条目"
          onPress={() => addLayer('dismiss')}
          testID="overlay-back-add-dismiss"
        />
        <Action
          label="添加拦截条目"
          onPress={() => addLayer('consume')}
          testID="overlay-back-add-consume"
        />
        <Action
          label="添加透传条目"
          onPress={() => addLayer('passthrough')}
          testID="overlay-back-add-passthrough"
        />
        <Action
          label="关闭下层 + 拦截顶部"
          onPress={() => addPair('consume')}
          testID="overlay-back-add-consume-pair"
        />
        <Action
          label="关闭下层 + 透传顶部"
          onPress={() => addPair('passthrough')}
          testID="overlay-back-add-passthrough-pair"
        />
        <Action
          label="清空条目"
          onPress={() => ids.forEach(removeLayer)}
          testID="overlay-back-clear"
        />
      </View>
      <Text selectable testID="overlay-back-platform">
        平台：{Platform.OS as string}
      </Text>
      <Text selectable testID="overlay-back-result">
        返回键事件 {backResult.count} 次：{' '}
        {backResult.count ? (backResult.consumed ? '已拦截' : '已透传') : '尚未触发'}
      </Text>
      <Text selectable>当前浮层条目数：{entries.length}</Text>
      <Text selectable>按下 Android 系统返回键以触发 Host 监听器。</Text>
    </LabSection>
  )
}

function BackLayer({ behavior, onClose }: { behavior: OverlayBackBehavior; onClose: () => void }) {
  const behaviorLabel =
    behavior === 'dismiss' ? '关闭' : behavior === 'consume' ? '拦截' : '透传'
  return (
    <View pointerEvents="box-none" style={styles.layer}>
      <View style={styles.card}>
        <Text style={styles.title}>顶部浮层</Text>
        <Text>返回键行为：{behaviorLabel}</Text>
        <Text>拦截和透传模式仍可手动关闭。</Text>
        <Action label="关闭浮层" onPress={onClose} testID="overlay-back-close" />
      </View>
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
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action} testID={testID}>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  layer: { ...StyleSheet.absoluteFill },
  card: {
    position: 'absolute',
    top: '36%',
    alignSelf: 'center',
    width: '84%',
    maxWidth: 360,
    gap: 10,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#7c3aed',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.24)',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  action: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#334155',
  },
  actionLabel: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
})
