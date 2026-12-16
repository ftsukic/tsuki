/**
 * @title 基础浮动面板
 * @description 在有界预览容器中拖动具有三个锚点的面板。
 */
import { FloatingPanel, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const theme = useTsukiTheme()
  return (
    <View style={{ gap: 12 }}>
      <Text className="text-tsuki-foreground">拖动把手，在三个锚点之间切换。</Text>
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
        <View style={{ padding: 16, gap: 6 }}>
          <Text className="text-tsuki-foreground" style={{ fontSize: 16, fontWeight: '600' }}>
            面板预览
          </Text>
          <Text className="text-tsuki-muted">面板固定在此带边框容器的底部。</Text>
        </View>
        <FloatingPanel testID="floating-panel-basic" anchors={[92, 168, 260]} defaultHeight={92}>
          <View style={{ gap: 8, padding: 20 }}>
            <Text className="text-tsuki-foreground" style={{ fontSize: 16, fontWeight: '600' }}>
              浮动内容
            </Text>
            <Text className="text-tsuki-muted">
              向上拖动横条展开面板，松开后会吸附到最近的锚点。
            </Text>
          </View>
        </FloatingPanel>
      </View>
    </View>
  )
}
