/**
 * @title Basic actions
 * @description Opens a rounded bottom ActionSheet and selects an action.
 */
import { ActionSheet, Button, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  const [lastAction, setLastAction] = useState('尚未选择')

  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button onPress={() => setVisible(true)}>Choose an action</Button>
      <Text>最近选择：{lastAction}</Text>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Share item"
        actions={[
          {
            name: 'Copy link',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
          {
            name: 'Send to a friend',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
          {
            name: 'Save to files',
            onPress: (action, index) =>
              setLastAction('第' + (index + 1) + '项：' + String(action.name)),
          },
        ]}
      />
    </View>
  )
}
