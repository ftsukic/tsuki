/**
 * @title SwipeCellGroup
 * @description Groups legacy cells so opening one closes the others in the group.
 */
import { StyleSheet, Text, View } from 'react-native'
import { SwipeCell, SwipeCellGroup } from '@ftsukic/tsuki'

export default function Group() {
  return (
    <SwipeCellGroup>
      <SwipeCell
        closeOnActionPress
        rightActions={[{ key: 'delete', text: '删除', color: 'danger', onPress: () => undefined }]}
      >
        <View style={styles.content}>
          <Text>第一行</Text>
        </View>
      </SwipeCell>
      <SwipeCell
        closeOnActionPress
        rightActions={[{ key: 'delete', text: '删除', color: 'danger', onPress: () => undefined }]}
      >
        <View style={styles.content}>
          <Text>第二行</Text>
        </View>
      </SwipeCell>
    </SwipeCellGroup>
  )
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
})
