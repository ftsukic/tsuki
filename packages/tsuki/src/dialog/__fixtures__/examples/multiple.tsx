/**
 * @title 独立服务
 * @description 多个服务共用同一 Root 时仍保持彼此独立。
 */
import { useState } from 'react'
import { Button, DialogServiceBridge, Text, createDialogService } from '@ftsukic/tsuki'
import type { DialogResult } from '@ftsukic/tsuki'

const firstService = createDialogService()
const secondService = createDialogService()

function formatResult(result: DialogResult) {
  if (result.action === 'dismiss') {
    const reasons = {
      cancel: '取消',
      overlay: '点击遮罩',
      back: '返回键',
      programmatic: '程序调用',
    }
    return '已关闭（' + reasons[result.reason] + '）'
  }
  return result.action === 'confirm' ? '已确认' : '已取消'
}

export default function DialogMultipleServicesExample() {
  const [result, setResult] = useState('暂无结果')

  return (
    <>
      <DialogServiceBridge service={firstService} />
      <DialogServiceBridge service={secondService} />
      <Button
        onPress={() => {
          void firstService.alert({ title: '第一个服务' }).then((value) => {
            setResult('第一个服务：' + formatResult(value))
          })
        }}
      >
        打开第一个服务
      </Button>
      <Button
        onPress={() => {
          void secondService.confirm({ title: '第二个服务' }).then((value) => {
            setResult('第二个服务：' + formatResult(value))
          })
        }}
      >
        打开第二个服务
      </Button>
      <Text>最近结果：{result}</Text>
    </>
  )
}
