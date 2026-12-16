/**
 * @title 命令式服务
 * @description 使用 Promise API 前，将 DialogService 绑定到当前 TsukiProvider。
 */
import { useState } from 'react'
import { Button, DialogServiceBridge, Text, createDialogService, useDialog } from '@ftsukic/tsuki'
import type { DialogResult } from '@ftsukic/tsuki'

const dialogService = createDialogService()

export default function DialogImperativeExample() {
  const dialog = useDialog()
  const [result, setResult] = useState('暂无结果')

  const showResult = async (source: string, promise: Promise<DialogResult>) => {
    const value = await promise
    setResult(
      source +
        '：' +
        (value.action === 'dismiss'
          ? '已关闭（' +
            { cancel: '取消', overlay: '点击遮罩', back: '返回键', programmatic: '程序调用' }[
              value.reason
            ] +
            '）'
          : value.action === 'confirm'
            ? '已确认'
            : '已取消'),
    )
  }

  return (
    <>
      <DialogServiceBridge service={dialogService} />
      <Button
        onPress={() => {
          void showResult(
            'useDialog 提示',
            dialog.alert({ title: '已保存', message: '通过 useDialog 直接打开。' }),
          )
        }}
      >
        使用 useDialog 打开
      </Button>
      <Button
        variant="outlined"
        onPress={() => {
          void showResult(
            '服务确认',
            dialogService.confirm({ title: '保存更改？', message: '更改已准备就绪。' }),
          )
        }}
      >
        使用服务打开
      </Button>
      <Text>最近结果：{result}</Text>
    </>
  )
}
