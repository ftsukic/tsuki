/**
 * @title Controlled custom content
 * @description Manually control a portal panel anchored to a custom trigger and render arbitrary content.
 */
import { useState } from 'react'
import { Button, Dropdown, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function CustomContent() {
  const [visible, setVisible] = useState(false)
  return (
    <View style={{ gap: 8 }}>
      <Dropdown
        content={<Text className="p-4 text-tsuki-foreground">Custom panel content</Text>}
        trigger="manual"
        visible={visible}
        onVisibleChange={setVisible}
        closeOnPressOutside
      >
        <Button onPress={() => setVisible((value) => !value)}>Toggle panel</Button>
      </Dropdown>
      <Text>{visible ? 'Panel open' : 'Panel closed'}</Text>
    </View>
  )
}
