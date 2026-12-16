/**
 * @title 选择操作栏
 * @description 在底部栏中组合选择计数、取消和确认按钮。
 */
import { useState } from 'react'
import { BottomBar, Button, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Actions() {
  const [selected, setSelected] = useState(3)
  return (
    <Surface bordered padding={0} radius={12} style={{ height: 200, position: 'relative' }}>
      <View style={{ gap: 12, padding: 16, paddingBottom: 96 }}>
        <Text className="text-base font-semibold text-tsuki-foreground">选择要邀请的成员</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            size="small"
            variant="secondary"
            onPress={() => setSelected((value) => Math.max(0, value - 1))}
          >
            -1
          </Button>
          <Button
            size="small"
            variant="secondary"
            onPress={() => setSelected((value) => value + 1)}
          >
            +1
          </Button>
        </View>
      </View>
      <BottomBar styles={{ content: { gap: 8 } }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-tsuki-muted">已选 {selected}</Text>
          <Text className="font-semibold text-tsuki-foreground">可以发送邀请</Text>
        </View>
        <Button size="small" variant="secondary">
          取消
        </Button>
        <Button size="small">确认</Button>
      </BottomBar>
    </Surface>
  )
}
