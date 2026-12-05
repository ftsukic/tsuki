/**
 * @title Independent services
 * @description Separate services remain independent even when they share the same Root.
 */
import { useState } from 'react'
import { Button, DialogServiceBridge, Text, createDialogService } from '@ftsukic/tsuki'
import type { DialogResult } from '@ftsukic/tsuki'

const firstService = createDialogService()
const secondService = createDialogService()

function formatResult(result: DialogResult) {
  return result.action === 'dismiss' ? 'dismissed (' + result.reason + ')' : result.action
}

export default function DialogMultipleServicesExample() {
  const [result, setResult] = useState('No result yet')

  return (
    <>
      <DialogServiceBridge service={firstService} />
      <DialogServiceBridge service={secondService} />
      <Button
        onPress={() => {
          void firstService.alert({ title: 'First service' }).then((value) => {
            setResult('First service: ' + formatResult(value))
          })
        }}
      >
        Open first
      </Button>
      <Button
        onPress={() => {
          void secondService.confirm({ title: 'Second service' }).then((value) => {
            setResult('Second service: ' + formatResult(value))
          })
        }}
      >
        Open second
      </Button>
      <Text>最近结果: {result}</Text>
    </>
  )
}
