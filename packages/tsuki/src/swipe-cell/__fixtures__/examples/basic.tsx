/**
 * @title Right actions
 * @description Reveals a danger delete action when the legacy cell is swiped left.
 */
import { StyleSheet, Text, View } from 'react-native'
import { SwipeCell } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <SwipeCell
      closeOnActionPress
      rightActions={[{ key: 'delete', text: '删除', color: 'danger', onPress: () => undefined }]}
    >
      <View style={styles.content}>
        <Text>会话标题</Text>
      </View>
    </SwipeCell>
  )
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
})
