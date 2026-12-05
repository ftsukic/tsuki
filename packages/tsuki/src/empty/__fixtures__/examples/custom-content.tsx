/**
 * @title Custom content
 * @description Replace the illustration with a custom React node or hide it.
 */
import { View } from 'react-native'
import { Empty } from '@ftsukic/tsuki'

export default function CustomContent() {
  return (
    <View style={{ gap: 12 }}>
      <Empty
        image={
          <View style={{ height: 56, width: 56, borderRadius: 28, backgroundColor: '#8b5cf6' }} />
        }
        title="A custom illustration"
        description="The image slot accepts any React node."
      />
      <Empty
        image={null}
        title="No illustration"
        description="Hide the image when text is enough."
      />
    </View>
  )
}
