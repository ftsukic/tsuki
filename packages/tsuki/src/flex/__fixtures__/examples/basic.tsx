/**
 * @title 基础布局
 * @description 使用已弃用的 Flex 容器将色块横向排列并设置间距。
 */
import { Flex, Surface, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Flex gap={8}>
      <Surface bordered padding={8}>
        <Text>编辑</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>分享</Text>
      </Surface>
      <Surface bordered padding={8}>
        <Text>保存</Text>
      </Surface>
    </Flex>
  )
}
