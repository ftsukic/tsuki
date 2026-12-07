/**
 * @title Date and time modes
 * @description Switches between date, time, and combined selection columns.
 */
import { useState } from 'react'
import { DatePicker, Text } from '@ftsukic/tsuki'
import type { DatePickerMode } from '@ftsukic/tsuki'
import { View } from 'react-native'

const modes: DatePickerMode[] = ['date', 'time', 'datetime']

export default function Modes() {
  const [mode, setMode] = useState<DatePickerMode>('datetime')
  const [value, setValue] = useState(new Date(2026, 5, 15, 9, 30))
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {modes.map((item) => (
          <Text key={item} onPress={() => setMode(item)}>
            {item}
          </Text>
        ))}
      </View>
      <DatePicker
        mode={mode}
        value={value}
        onChange={setValue}
        minDate={new Date(2026, 5, 10, 8, 0)}
        maxDate={new Date(2026, 5, 20, 18, 0)}
        minuteStep={15}
      />
      <Text>{value.toLocaleString()}</Text>
    </View>
  )
}
