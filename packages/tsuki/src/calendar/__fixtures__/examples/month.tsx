/**
 * @title Month view and marks
 * @description Selects a date and shows colored dots on marked days.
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
          '2026-06-15': [{ label: 'Team meeting' }],
          '2026-06-18': [{ color: '#00B42A', label: 'Release' }, { color: '#FF7D00' }],
        }}
      />
      <Text>Selected: {value.toLocaleDateString()}</Text>
    </View>
  )
}
