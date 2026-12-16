/**
 * @title ScrollView 锚点
 * @description 使用 FloatingScrollView（UI 线程滚动追踪），让 Tooltip 平滑跟随且不会抖动或在滚动时关闭。
 */
import { Button, FloatingScrollView, Text, Tooltip } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function TooltipScrolling() {
  return (
    <FloatingScrollView nestedScrollEnabled style={{ maxHeight: 220 }}>
      <View style={{ gap: 28, padding: 16 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <Text key={index}>滚动以移动锚点（{index + 1}）</Text>
        ))}
        <Tooltip
          asChild
          content="滚动时，此提示会平滑跟随触发器。"
          placement="top"
          scrollBehavior="follow"
          trigger="press"
        >
          <Button variant="outlined">点击后滚动（跟随）</Button>
        </Tooltip>
        <Tooltip
          asChild
          content="开始滚动时，此提示会自动关闭。"
          placement="bottom"
          scrollBehavior="dismiss"
          trigger="press"
        >
          <Button variant="outlined">点击后滚动（关闭）</Button>
        </Tooltip>
        {Array.from({ length: 6 }, (_, index) => (
          <Text key={index}>可滚动内容（{index + 7}）</Text>
        ))}
      </View>
    </FloatingScrollView>
  )
}
