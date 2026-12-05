/**
 * @title Async beforeClose
 * @description Hold the Dialog open while an asynchronous validation is running.
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function DialogBeforeCloseExample() {
  const [visible, setVisible] = useState(false)
  const [allowClose, setAllowClose] = useState(true)
  const [status, setStatus] = useState('Ready to validate')
  return (
    <>
      <Button onPress={() => setVisible(true)}>Validate before closing</Button>
      <Text>Status: {status}</Text>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="Submit changes?"
        message="Toggle the validation result, then confirm."
        beforeClose={async (action) => {
          setStatus('Checking ' + action + '…')
          await new Promise((resolve) => setTimeout(resolve, 500))
          if (!allowClose) {
            setStatus('Close rejected; the Dialog stays open')
            return false
          }
          setStatus('Validation passed')
          return true
        }}
      >
        <View style={{ gap: 12 }}>
          <Text>Current status: {status}</Text>
          <Button variant="outlined" onPress={() => setAllowClose((value) => !value)}>
            {allowClose ? 'Reject close after validation' : 'Allow close after validation'}
          </Button>
        </View>
      </Dialog>
    </>
  )
}
