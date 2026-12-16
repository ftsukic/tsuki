/**
 * @title 大年份范围
 * @description 打开 1920–2120 年的日期范围，查看较长年份滚轮是否保持流畅。
 */
import { useState } from 'react'
import { Button, DatePicker, Popup } from '@ftsukic/tsuki'

export default function LargeRange() {
  const [visible, setVisible] = useState(false)
  const [value, setValue] = useState(new Date(2026, 5, 15))
  return (
    <>
      <Button onPress={() => setVisible(true)}>选择年份（1920–2120）</Button>
      <Popup visible={visible} onVisibleChange={setVisible} position="bottom" round>
        <DatePicker
          mode="date"
          value={value}
          minDate={new Date(1920, 0, 1)}
          maxDate={new Date(2120, 11, 31)}
          onChange={setValue}
          onConfirm={() => setVisible(false)}
          onCancel={() => setVisible(false)}
        />
      </Popup>
    </>
  )
}
