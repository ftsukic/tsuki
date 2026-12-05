/**
 * @title Image presets
 * @description Pick an illustration that matches the empty state.
 */
import { View } from 'react-native'
import { Empty } from '@ftsukic/tsuki'

export default function Presets() {
  return (
    <View style={{ gap: 12 }}>
      <Empty image="default" title="No items yet" description="Items you add will appear here." />
      <Empty image="search" title="No results" description="Try a different search." />
      <Empty
        image="network"
        title="Connection unavailable"
        description="Check your connection and try again."
      />
      <Empty image="error" title="Something went wrong" description="Please try again later." />
    </View>
  )
}
