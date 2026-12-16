/**
 * @title 月视图与标记
 * @description 选择日期，并在指定日期显示彩色圆点标记。
 */
import { useState } from 'react'
import { Calendar, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Month() {
  const [value, setValue] = useState(new Date(2026, 5, 15))
  return (
    <View style={{ gap: 8 }}>
      <Calendar
        value={value}
        onChange={setValue}
        markedDates={{
          '2026-06-15': [{ label: '团队会议' }],
          '2026-06-18': [{ color: '#00B42A', label: '发布' }, { color: '#FF7D00' }],
        }}
      />
      <Text>已选择：{value.toLocaleDateString('zh-CN')}</Text>
    </View>
  )
}
