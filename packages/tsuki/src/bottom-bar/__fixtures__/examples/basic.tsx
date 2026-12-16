/**
 * @title 基础底部栏
 * @description 展示固定底部栏、任意内容和主要操作。
 */
import { BottomBar, Button, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <Surface bordered padding={0} radius={12} style={{ height: 200, position: 'relative' }}>
      <View style={{ gap: 8, padding: 16, paddingBottom: 96 }}>
        <Text className="text-base font-semibold text-tsuki-foreground">页面内容</Text>
        <Text className="text-tsuki-muted">BottomBar 固定在相对定位的页面容器底部。</Text>
      </View>
      <BottomBar styles={{ content: { gap: 8 } }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-tsuki-foreground">已选 3 项</Text>
        </View>
        <Button size="small">继续</Button>
      </BottomBar>
    </Surface>
  )
}
