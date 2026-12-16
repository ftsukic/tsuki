/**
 * @title 嵌套文本
 * @description 在按钮内容区域中保留嵌套 Text 的样式。
 */

import { Button, Text } from '@ftsukic/tsuki'

export default function NestedText() {
  return (
    <Button variant="solid">
      <Text>
        确认<Text className="font-bold">删除</Text>
      </Text>
    </Button>
  )
}
