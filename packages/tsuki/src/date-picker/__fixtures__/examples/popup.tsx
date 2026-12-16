/**
 * @title 弹窗组合
 * @description 在底部 Popup 中展示 DatePicker，并在确认后关闭弹窗。
 */
import { useState } from 'react'
import { Button, DatePicker, Popup } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupExample() {
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState(new Date(2026, 5, 15))
  return (
    <View>
      <Button onPress={() => setVisible(true)}>选择日期</Button>
      <Popup
        visible={visible}
        onVisibleChange={setVisible}
        position="bottom"
        round
        safeAreaInsetBottom
      >
        <DatePicker
          mode="date"
          value={value}
          onChange={setValue}
          onConfirm={() => setVisible(false)}
          onCancel={() => setVisible(false)}
        />
      </Popup>
    </View>
  )
}
