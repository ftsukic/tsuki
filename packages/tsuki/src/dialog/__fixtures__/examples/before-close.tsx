/**
 * @title 异步关闭校验
 * @description 异步校验运行期间保持对话框打开。
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function DialogBeforeCloseExample() {
  const [visible, setVisible] = useState(false)
  const [allowClose, setAllowClose] = useState(true)
  const [status, setStatus] = useState('准备校验')
  return (
    <>
      <Button onPress={() => setVisible(true)}>关闭前校验</Button>
      <Text>状态：{status}</Text>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="提交更改？"
        message="切换校验结果后再确认。"
        beforeClose={async (action) => {
          const actionLabels = {
            confirm: '确认',
            cancel: '取消',
            overlay: '点击遮罩关闭',
            back: '按返回键关闭',
          }
          setStatus('正在校验' + actionLabels[action] + '…')
          await new Promise((resolve) => setTimeout(resolve, 500))
          if (!allowClose) {
            setStatus('关闭请求未通过，对话框保持打开')
            return false
          }
          setStatus('校验通过')
          return true
        }}
      >
        <View style={{ gap: 12 }}>
          <Text>当前状态：{status}</Text>
          <Button variant="outlined" onPress={() => setAllowClose((value) => !value)}>
            {allowClose ? '校验后拒绝关闭' : '校验后允许关闭'}
          </Button>
        </View>
      </Dialog>
    </>
  )
}
