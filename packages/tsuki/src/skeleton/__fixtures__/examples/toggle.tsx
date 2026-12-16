/**
 * @title 加载状态切换
 * @description 切换骨架屏占位与实际内容。
 */
import { useState } from 'react'
import { Button, Skeleton, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Toggle() {
  const [loading, setLoading] = useState(true)
  return (
    <View style={{ gap: 12 }}>
      <Button size="small" variant="secondary" onPress={() => setLoading((value) => !value)}>
        {loading ? '显示实际内容' : '显示骨架屏'}
      </Button>
      <Skeleton loading={loading} avatar title row={2}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Surface
            padding={0}
            radius={20}
            className="h-10 w-10 items-center justify-center bg-tsuki-primary"
          >
            <Text className="font-semibold text-tsuki-primary-foreground">T</Text>
          </Surface>
          <View style={{ flex: 1, gap: 2 }}>
            <Text className="font-semibold text-tsuki-foreground">Tsuki 团队</Text>
            <Text className="text-tsuki-muted">本周报告已生成，可以查看。</Text>
          </View>
        </View>
      </Skeleton>
    </View>
  )
}
