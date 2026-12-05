/**
 * @title Interactive content
 * @description Keeps menu actions interactive while the outside hit-test area closes the Popover.
 */
import { Button, Popover, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function InteractivePopover() {
  const [message, setMessage] = useState('Choose an action')
  const [visible, setVisible] = useState(false)

  const choose = (nextMessage: string) => {
    setMessage(nextMessage)
    setVisible(false)
  }

  return (
    <View style={{ gap: 8 }}>
      <Text>{message}</Text>
      <Popover
        content={
          <View style={{ gap: 8 }}>
            <Button onPress={() => choose('First action selected')}>First action</Button>
            <Button onPress={() => choose('Second action selected')} variant="outlined">
              Second action
            </Button>
          </View>
        }
        placement="bottom-start"
        visible={visible}
        onVisibleChange={setVisible}
        asChild
      >
        <Button variant="outlined">Open actions</Button>
      </Popover>
    </View>
  )
}
