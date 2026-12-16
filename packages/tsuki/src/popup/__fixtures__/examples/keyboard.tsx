/**
 * @title 键盘避让
 * @description 使底部表单避开键盘，并将获得焦点的输入框滚动到可视区域。
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Button, Input, Popup, Text } from '@ftsukic/tsuki'
import type { PopupPosition } from '@ftsukic/tsuki'

export default function PopupKeyboard() {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState<PopupPosition>('bottom')

  const openAt = (nextPosition: PopupPosition) => {
    setPosition(nextPosition)
    setVisible(true)
  }

  return (
    <>
      <Button onPress={() => openAt('bottom')}>打开底部输入表单</Button>
      <Button onPress={() => openAt('center')}>打开居中输入表单</Button>
      <Popup
        keyboardAvoiding
        position={position}
        safeAreaInsetBottom
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">联系信息</Text>
          <Input placeholder="姓名" />
          <Input keyboardType="email-address" placeholder="邮箱" />
          <Input placeholder="备注" />
          <Button onPress={() => setVisible(false)}>提交并关闭</Button>
        </View>
      </Popup>
    </>
  )
}
