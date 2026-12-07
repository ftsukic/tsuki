/**
 * @title Basic
 * @description Selects one string option and shows the current value.
 */
import { useState } from 'react'
import { Segmented, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [value, setValue] = useState<string | number>('list')

  return (
    <View style={{ gap: 8 }}>
      <Segmented
        options={['list', 'grid']}
        value={value}
        onChange={setValue}
        styles={{
          indicator: { backgroundColor: '#055ffd' },
          label: { color: '#8c8c8c' },
          selectedLabel: { color: '#ffffff', fontWeight: '600' },
        }}
      />
      <Text>View: {value}</Text>
    </View>
  )
}
