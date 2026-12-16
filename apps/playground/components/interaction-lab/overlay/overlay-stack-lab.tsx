import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text } from '@ftsukic/tsuki'
import { LabSection } from '@/components/interaction-lab/common/lab-screen'
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'

export function OverlayStackLab() {
  const { entries, mount, update, unmount, hostEnabled, setHostEnabled } = useOverlayRuntime()
  const [ids, setIds] = useState<number[]>([])
  const [revision, setRevision] = useState(0)
  const nextOrder = useRef(1)
  const orderById = useRef(new Map<number, number>())
  const idsRef = useRef(ids)
  idsRef.current = ids

  useEffect(
    () => () => {
      idsRef.current.forEach((id) => unmount(id))
      setHostEnabled(true)
    },
    [setHostEnabled, unmount],
  )

  const addLayer = () => {
    const order = nextOrder.current++
    let id = 0
    id = mount({
      content: <StackLayer order={order} revision={0} onClose={() => removeLayer(id)} />,
      backBehavior: 'consume',
    })
    orderById.current.set(id, order)
    setIds((current) => [...current, id])
  }

  const removeLayer = (id: number) => {
    unmount(id)
    orderById.current.delete(id)
    setIds((current) => current.filter((entryId) => entryId !== id))
  }

  const addThreeLayers = () => {
    addLayer()
    addLayer()
    addLayer()
  }

  const updateTop = () => {
    const id = ids.at(-1)
    if (!id) return
    const nextRevision = revision + 1
    const order = orderById.current.get(id)
    if (!order) return
    update(id, {
      content: <StackLayer order={order} revision={nextRevision} onClose={() => removeLayer(id)} />,
    })
    setRevision(nextRevision)
  }

  const removeMiddle = () => {
    if (ids.length < 2) return
    removeLayer(ids[Math.floor(ids.length / 2)])
  }

  return (
    <>
      <LabSection
        title="有序浮层堆叠"
        description="每张卡片对应一个浮层注册表条目。新条目位于已有条目上方，更新条目不会改变其位置。"
      >
        <View style={styles.actions}>
          <Action label="添加一层" onPress={addLayer} testID="overlay-stack-add" />
          <Action label="添加三层" onPress={addThreeLayers} testID="overlay-stack-add-three" />
          <Action label="更新顶部条目" onPress={updateTop} testID="overlay-stack-update" />
          <Action
            label="移除中间条目"
            onPress={removeMiddle}
            testID="overlay-stack-remove-middle"
          />
          <Action
            label={hostEnabled ? '取消注册宿主' : '注册宿主'}
            onPress={() => setHostEnabled(!hostEnabled)}
            testID="overlay-stack-toggle-host"
          />
          <Action
            label="清空堆叠"
            onPress={() => ids.forEach(removeLayer)}
            testID="overlay-stack-clear"
          />
        </View>
        <Text selectable testID="overlay-stack-host-status">
          视图宿主：{hostEnabled ? '已注册' : '暂时取消注册'}
        </Text>
        <Text selectable testID="overlay-stack-entry-count">
          浮层注册表条目数：{entries.length}
        </Text>
        {ids.length ? (
          <View style={styles.list}>
            {ids.map((id, index) => (
              <Text key={id} selectable testID={`overlay-stack-order-${index + 1}`}>
                第 {index + 1} 层：条目 {id}
              </Text>
            ))}
          </View>
        ) : (
          <Text>当前没有已挂载的浮层。</Text>
        )}
      </LabSection>
    </>
  )
}

function StackLayer({
  order,
  revision,
  onClose,
}: {
  order: number
  revision: number
  onClose: () => void
}) {
  return (
    <View
      pointerEvents="box-none"
      style={styles.layer}
      testID={`overlay-stack-layer-content-${order}`}
    >
      <View
        style={[
          styles.card,
          { top: 72 + order * 18, borderColor: order % 2 ? '#60a5fa' : '#c084fc' },
        ]}
      >
        <Text style={styles.title}>浮层第 {order} 层</Text>
        <Text selectable>当前版本：{revision}</Text>
        <Text selectable>返回键行为：拦截</Text>
        <Action
          label="关闭此层"
          onPress={onClose}
          testID={`overlay-stack-close-${order}`}
        />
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
  list: { gap: 4 },
  layer: { ...StyleSheet.absoluteFill },
  card: {
    position: 'absolute',
    alignSelf: 'center',
    width: '82%',
    maxWidth: 360,
    gap: 10,
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    backgroundColor: '#ffffff',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.24)',
  },
  title: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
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
