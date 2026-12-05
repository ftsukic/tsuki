/**
 * @title Action states
 * @description Shows disabled, loading, custom color, and destructive actions.
 */
import { ActionSheet, Button, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function States() {
  const [visible, setVisible] = useState(false)
  const [lastAction, setLastAction] = useState('尚未选择')
  const { semantic } = useTsukiTheme()

  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Show action states
      </Button>
      <Text>最近选择：{lastAction}</Text>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Upload status"
        actions={[
          {
            name: 'Upload complete',
            color: semantic.colorSuccess,
            onPress: (action) => setLastAction(String(action.name)),
          },
          { name: 'Uploading', loading: true },
          { name: 'Unavailable action', disabled: true },
          {
            name: 'Delete local copy',
            destructive: true,
            onPress: (action) => setLastAction(String(action.name)),
          },
        ]}
      />
    </View>
  )
}
