/**
 * @title Actions on both sides
 * @description Shows a primary action on the left and a danger action on the right.
 */
import { StyleSheet, Text, View } from 'react-native'
import { SwipeCell } from '@ftsukic/tsuki'

export default function BothSides() {
  return (
    <SwipeCell
      closeOnActionPress
      leftActions={[{ key: 'pin', text: '置顶', color: 'primary', onPress: () => undefined }]}
      rightActions={[{ key: 'delete', text: '删除', color: 'danger', onPress: () => undefined }]}
    >
      <View style={styles.content}>
        <Text>双向操作示例</Text>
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
