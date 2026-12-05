/**
 * @title Imperative service
 * @description Bind a DialogService to this TsukiProvider before using its Promise API.
 */
import { useState } from 'react'
import { Button, DialogServiceBridge, Text, createDialogService, useDialog } from '@ftsukic/tsuki'
import type { DialogResult } from '@ftsukic/tsuki'

const dialogService = createDialogService()

export default function DialogImperativeExample() {
  const dialog = useDialog()
  const [result, setResult] = useState('No result yet')

  const showResult = async (source: string, promise: Promise<DialogResult>) => {
    const value = await promise
    setResult(
      source +
        ': ' +
        (value.action === 'dismiss' ? 'dismissed (' + value.reason + ')' : value.action),
    )
  }

  return (
    <>
      <DialogServiceBridge service={dialogService} />
      <Button
        onPress={() => {
          void showResult(
            'useDialog alert',
            dialog.alert({ title: 'Saved', message: 'Opened directly with useDialog().' }),
          )
        }}
      >
        Show with useDialog
      </Button>
      <Button
        variant="outlined"
        onPress={() => {
          void showResult(
            'Service confirm',
            dialogService.confirm({ title: 'Save changes?', message: 'Your changes are ready.' }),
          )
        }}
      >
        Show with service
      </Button>
      <Text>最近结果: {result}</Text>
    </>
  )
}
