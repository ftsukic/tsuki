/**
 * @title Basic wheel
 * @description Selects a value from two independent wheel columns.
 */
import { useState } from 'react'
import { Picker, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const sizes = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
]

export default function Basic() {
  const [value, setValue] = useState<readonly (string | number)[]>(['medium', 2])
  return (
    <View style={{ gap: 8 }}>
      <Picker
        columns={[sizes, [1, 2, 3, 4]]}
        onChange={setValue}
        value={value}
        styles={{ root: { borderRadius: 8 } }}
      />
      <Text>Selection: {value.join(' / ')}</Text>
    </View>
  )
}
