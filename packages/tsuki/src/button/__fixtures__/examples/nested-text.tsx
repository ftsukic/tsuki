/**
 * @title Nested Text
 * @description Keeps nested Text styling inside the button content context.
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
