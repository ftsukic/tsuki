/**
 * @title Variants
 * @description Compares the six exported TextVariant choices and their typography hierarchy.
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
