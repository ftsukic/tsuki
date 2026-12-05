/**
 * @title Icon and semantic styles
 * @description Adds a leading icon and customizes root, content, and icon slots.
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SemanticStyles() {
  return (
    <View style={{ alignItems: 'flex-start', gap: 8 }}>
      <Tag
        icon={<View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffffff' }} />}
        classNames={{ root: 'bg-tsuki-success', content: 'font-semibold' }}
      >
        Synced
      </Tag>
    </View>
  )
}
