/**
 * @title Deep Nested
 * @description Shows inherited text classes through three levels of nested Text.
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
