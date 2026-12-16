/**
 * @title 锚点与实时高度
 * @description 显示当前高度，并通过命令式 ref API 在各锚点间切换。
 */
import { useRef, useState } from 'react'
import { Button, FloatingPanel, Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { FloatingPanelRef } from '@ftsukic/tsuki'
import { View } from 'react-native'

const anchors = [92, 168, 260]

export default function Anchors() {
  const ref = useRef<FloatingPanelRef>(null)
  const theme = useTsukiTheme()
  const [height, setHeight] = useState(anchors[0])
  return (
    <View style={{ gap: 12 }}>
      <Text className="text-tsuki-foreground">当前高度：{Math.round(height)}px</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {anchors.map((anchor) => (
          <Button
            key={anchor}
            size="small"
            variant="secondary"
            onPress={() => ref.current?.setHeight(anchor)}
          >
            {`${anchor}px`}
          </Button>
        ))}
      </View>
      <View
        style={{
          position: 'relative',
          height: 340,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.semantic.colorBorder,
          backgroundColor: theme.semantic.colorFill,
          overflow: 'hidden',
        }}
      >
        <FloatingPanel
          ref={ref}
          testID="floating-panel-anchors"
          anchors={anchors}
          defaultHeight={anchors[0]}
          onHeightChange={setHeight}
          onHeightChangeEnd={setHeight}
        >
          <View style={{ gap: 8, padding: 20 }}>
            <Text className="text-tsuki-foreground" style={{ fontSize: 16, fontWeight: '600' }}>
              实时高度
            </Text>
            <Text className="text-tsuki-muted">
              拖动面板或点击锚点按钮。上方文本会同步显示每次变化。
            </Text>
          </View>
        </FloatingPanel>
      </View>
    </View>
  )
}
