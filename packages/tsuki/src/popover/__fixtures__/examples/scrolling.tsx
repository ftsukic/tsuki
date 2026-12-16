/**
 * @title ScrollView 与箭头选项
 * @description 演示 FloatingScrollView（UI 线程跟随）、滚动时关闭、自动定位和可配置的箭头显示。
 */
import { Button, FloatingScrollView, Popover, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopoverScrolling() {
  return (
    <FloatingScrollView nestedScrollEnabled style={{ maxHeight: 240 }}>
      <View style={{ gap: 28, padding: 16 }}>
        {Array.from({ length: 5 }, (_, index) => (
          <Text key={index}>滚动以移动锚点（{index + 1}）</Text>
        ))}
        <Popover
          asChild
          closeOnPressOutside={false}
          content="滚动时会平滑跟随触发器。"
          placement="auto"
          scrollBehavior="follow"
        >
          <Button variant="outlined">点击后滚动（跟随 · 自动定位）</Button>
        </Popover>
        <Popover
          asChild
          closeOnPressOutside={false}
          content="开始滚动时自动关闭。"
          placement="bottom"
          scrollBehavior="dismiss"
        >
          <Button variant="outlined">点击后滚动（关闭）</Button>
        </Popover>
        <Popover asChild arrow={false} content="已禁用箭头的 Popover。" placement="bottom">
          <Button variant="outlined">点击查看无箭头 Popover</Button>
        </Popover>
        {Array.from({ length: 5 }, (_, index) => (
          <Text key={index}>可滚动内容（{index + 6}）</Text>
        ))}
      </View>
    </FloatingScrollView>
  )
}
