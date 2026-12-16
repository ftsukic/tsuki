/**
 * @title 受控显示
 * @description 由外部管理显示状态，并接收遮罩或返回键触发的关闭请求。
 */
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function ControlledPopup() {
  const [visible, setVisible] = useState(false)
  const [requestCount, setRequestCount] = useState(0)
  const [acceptRequests, setAcceptRequests] = useState(true)

  const requestClose = () => {
    setRequestCount((count) => count + 1)
    if (acceptRequests) setVisible(false)
  }

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开受控面板</Button>
      <Text>关闭请求：{requestCount}</Text>
      <Popup
        visible={visible}
        onVisibleChange={(nextVisible) => {
          if (nextVisible) setVisible(true)
          else requestClose()
        }}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">显示状态由父组件管理。</Text>
          <Text>收到的关闭请求：{requestCount}</Text>
          <Button variant="outlined" onPress={() => setAcceptRequests((value) => !value)}>
            {acceptRequests ? '拒绝关闭请求' : '接受关闭请求'}
          </Button>
          <Button onPress={requestClose}>请求关闭</Button>
        </View>
      </Popup>
    </>
  )
}
