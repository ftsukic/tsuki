/**
 * @title 基础提示
 * @description 打开简单对话框，并触发默认确认操作。
 */
import { Button, Dialog } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function DialogBasicExample() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>显示提示</Button>
      <Dialog visible={visible} onVisibleChange={setVisible} title="通知" message="更改已保存。" />
    </>
  )
}
