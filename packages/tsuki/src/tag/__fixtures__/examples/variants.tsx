/**
 * @title Variants and tones
 * @description Compares solid, soft, and outlined styles across semantic tones.
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Variants() {
  return (
    <View style={{ gap: 8 }}>
      {(['solid', 'soft', 'outline'] as const).map((variant) => (
        <View key={variant} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((tone) => (
            <Tag key={tone} variant={variant} tone={tone}>
              {tone}
            </Tag>
          ))}
        </View>
      ))}
    </View>
  )
}
