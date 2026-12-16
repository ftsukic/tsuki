/**
 * @title 嵌套文本
 * @description 保持文本连续排版，同时将其中一段文字加粗。
 */

import { Text } from '@ftsukic/tsuki'

export default function Nested() {
  return (
    <Text>
      你好，<Text className="font-bold">世界</Text>
    </Text>
  )
}
