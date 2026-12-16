/**
 * @title 基础提示
 * @description 点击按钮，显示一条简短提示。
 */
import { Button, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Basic() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>显示提示</Button>
      <Toast visible={visible} onVisibleChange={setVisible} message="内容已更新" duration={1800} />
    </>
  )
}
