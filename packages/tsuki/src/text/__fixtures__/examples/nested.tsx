/**
 * @title Nested
 * @description Applies bold styling to one nested segment while keeping a single text flow.
 */

import { Text } from '@ftsukic/tsuki'

export default function Nested() {
  return (
    <Text>
      你好，<Text className="font-bold">世界</Text>
    </Text>
  )
}
