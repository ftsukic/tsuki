/**
 * @title Basic tags
 * @description Shows the default solid tag and common semantic tones.
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function BasicTags() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Tag>Primary</Tag>
      <Tag tone="success">Success</Tag>
      <Tag tone="warning">Warning</Tag>
      <Tag tone="danger">Danger</Tag>
      <Tag tone="neutral">Neutral</Tag>
    </View>
  )
}
