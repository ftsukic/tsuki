/**
 * @title 确认与取消
 * @description 展示确认和取消操作，并在业务组件中处理按钮回调。
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function DialogConfirmExample() {
  const [visible, setVisible] = useState(false)
  const [result, setResult] = useState('暂无结果')
  return (
    <>
      <Text>最近结果: {result}</Text>
      <Button onPress={() => setVisible(true)}>删除项目</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="删除项目？"
        message="此操作无法撤销。"
        showCancelButton
        onConfirm={() => setResult('已确认')}
        onCancel={() => setResult('已取消')}
      />
    </>
  )
}
