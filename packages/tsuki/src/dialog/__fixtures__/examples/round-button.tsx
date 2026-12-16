/**
 * @title 圆角按钮
 * @description 使用胶囊形描边和实心按钮的备用页脚布局。
 */
import { Button, Dialog } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function DialogRoundButtonExample() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>显示圆角按钮</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="放弃草稿？"
        message="你可以继续编辑，也可以放弃草稿。"
        showCancelButton
        theme="round-button"
      />
    </>
  )
}
