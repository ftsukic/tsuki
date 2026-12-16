/**
 * @title 变体
 * @description 比较导出的六种 TextVariant 及其排版层级。
 */

import { Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Variants() {
  return (
    <View style={{ gap: 8 }}>
      {(['body', 'body-sm', 'label', 'caption', 'title', 'heading'] as const).map((variant) => (
        <Text key={variant} variant={variant}>
          {variant}
        </Text>
      ))}
    </View>
  )
}
