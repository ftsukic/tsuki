/**
 * @title Confirm and cancel
 * @description Provide both actions and keep the button callbacks in the business component.
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function DialogConfirmExample() {
  const [visible, setVisible] = useState(false)
  const [result, setResult] = useState('No result yet')
  return (
    <>
      <Text>最近结果: {result}</Text>
      <Button onPress={() => setVisible(true)}>Delete item</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="Delete item?"
        message="This action cannot be undone."
        showCancelButton
        onConfirm={() => setResult('Confirmed')}
        onCancel={() => setResult('Cancelled')}
      />
    </>
  )
}
