/**
 * @title 多层嵌套
 * @description 展示嵌套三层的 Text 如何继承文字类名。
 */

import { Text } from '@ftsukic/tsuki'

export default function DeepNested() {
  return (
    <Text>
      第一层{' '}
      <Text>
        第二层 <Text className="text-tsuki-primary">第三层主色</Text>
      </Text>
    </Text>
  )
}
