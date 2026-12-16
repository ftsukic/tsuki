/**
 * @title 日期与时间模式
 * @description 在日期、时间和日期时间组合选择列之间切换。
 */
import { useState } from 'react'
import { DatePicker, Segmented, Text } from '@ftsukic/tsuki'
import type { DatePickerMode } from '@ftsukic/tsuki'
import { View } from 'react-native'

const modes: DatePickerMode[] = ['date', 'time', 'datetime']

export default function Modes() {
  const [mode, setMode] = useState<DatePickerMode>('datetime')
  const [value, setValue] = useState(new Date(2026, 5, 15, 9, 30))
  return (
    <View style={{ gap: 8 }}>
      <Segmented
        block
        value={mode}
        options={modes.map((item) => ({
          label: item === 'date' ? '日期' : item === 'time' ? '时间' : '日期时间',
          value: item,
        }))}
        onChange={(next) => {
          if (next === 'date' || next === 'time' || next === 'datetime') setMode(next)
        }}
      />
      <DatePicker
        mode={mode}
        value={value}
        onChange={setValue}
        minDate={new Date(2024, 0, 1)}
        maxDate={new Date(2028, 11, 31, 23, 59)}
        minuteStep={15}
      />
      <Text>当前选择：{value.toLocaleString('zh-CN')}</Text>
    </View>
  )
}
