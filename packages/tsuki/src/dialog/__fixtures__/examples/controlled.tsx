/**
 * @title 受控显示
 * @description 在父组件中管理显示状态，并显式处理关闭请求。
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { useState } from 'react'

export default function DialogControlledExample() {
  const [visible, setVisible] = useState(false)
  const [closeOnOverlay, setCloseOnOverlay] = useState(false)
  const [acceptRequests, setAcceptRequests] = useState(true)
  const [requestCount, setRequestCount] = useState(0)

  const requestClose = () => {
    setRequestCount((count) => count + 1)
    if (acceptRequests) setVisible(false)
  }
  return (
    <>
      <Button onPress={() => setVisible(true)}>打开受控对话框</Button>
      <Text>收到的关闭请求：{requestCount}</Text>
      <Dialog
        visible={visible}
        closeOnPressOverlay={closeOnOverlay}
        onVisibleChange={(nextVisible) => {
          if (nextVisible) setVisible(true)
          else requestClose()
        }}
        title="受控对话框"
      >
        <View style={{ gap: 12 }}>
          <Text>由父组件决定是否接受每次关闭请求。</Text>
          <Text>收到的请求：{requestCount}</Text>
          <Button variant="outlined" onPress={() => setCloseOnOverlay((value) => !value)}>
            {closeOnOverlay ? '禁用点击遮罩关闭' : '启用点击遮罩关闭'}
          </Button>
          <Button variant="outlined" onPress={() => setAcceptRequests((value) => !value)}>
            {acceptRequests ? '拒绝关闭请求' : '接受关闭请求'}
          </Button>
          <Button onPress={requestClose}>请求关闭</Button>
        </View>
      </Dialog>
    </>
  )
}
