/**
 * @title Text Cascade
 * @description Compares inherited button text styling with an explicit Text variant and class.
 */

import { Button, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function TextCascade() {
  return (
    <View style={{ gap: 8 }}>
      <Button>
        <Text>默认实心样式</Text>
      </Button>
      <Button variant="outlined">
        <Text variant="caption">显式 caption 变体</Text>
      </Button>
      <Button variant="ghost">
        <Text className="text-tsuki-danger">语义危险色覆盖</Text>
      </Button>
    </View>
  )
}
