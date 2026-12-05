/**
 * @title Controlled visibility
 * @description Keep visibility in the parent and answer close requests explicitly.
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function DialogControlledExample() {
  const [visible, setVisible] = useState(false)
  const [closeOnOverlay, setCloseOnOverlay] = useState(false)
  const [acceptRequests, setAcceptRequests] = useState(true)
  const [requestCount, setRequestCount] = useState(0)

  const requestClose = () => {
    setRequestCount((count) => count + 1)
    if (acceptRequests) setVisible(false)
  }
  return (
    <>
      <Button onPress={() => setVisible(true)}>Open controlled Dialog</Button>
      <Text>Close requests received: {requestCount}</Text>
      <Dialog
        visible={visible}
        closeOnPressOverlay={closeOnOverlay}
        onVisibleChange={(nextVisible) => {
          if (nextVisible) setVisible(true)
          else requestClose()
        }}
        title="Controlled"
      >
        <View style={{ gap: 12 }}>
          <Text>The parent decides whether each close request is accepted.</Text>
          <Text>Requests received: {requestCount}</Text>
          <Button variant="outlined" onPress={() => setCloseOnOverlay((value) => !value)}>
            {closeOnOverlay ? 'Disable overlay close' : 'Enable overlay close'}
          </Button>
          <Button variant="outlined" onPress={() => setAcceptRequests((value) => !value)}>
            {acceptRequests ? 'Reject close requests' : 'Accept close requests'}
          </Button>
          <Button onPress={requestClose}>Request close</Button>
        </View>
      </Dialog>
    </>
  )
}
