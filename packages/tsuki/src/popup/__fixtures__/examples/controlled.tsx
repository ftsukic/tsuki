/**
 * @title Controlled Visibility
 * @description Keeps visibility in the owner and receives mask or Back close requests.
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function ControlledPopup() {
  const [visible, setVisible] = useState(false)
  const [requestCount, setRequestCount] = useState(0)
  const [acceptRequests, setAcceptRequests] = useState(true)

  const requestClose = () => {
    setRequestCount((count) => count + 1)
    if (acceptRequests) setVisible(false)
  }

  return (
    <>
      <Button onPress={() => setVisible(true)}>Show controlled Popup</Button>
      <Text>Close requests: {requestCount}</Text>
      <Popup
        visible={visible}
        onVisibleChange={(nextVisible) => {
          if (nextVisible) setVisible(true)
          else requestClose()
        }}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">The parent owns visible.</Text>
          <Text>Close requests received: {requestCount}</Text>
          <Button variant="outlined" onPress={() => setAcceptRequests((value) => !value)}>
            {acceptRequests ? 'Reject close requests' : 'Accept close requests'}
          </Button>
          <Button onPress={requestClose}>Request close</Button>
        </View>
      </Popup>
    </>
  )
}
