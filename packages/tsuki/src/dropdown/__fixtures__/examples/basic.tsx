/**
 * @title Options menu
 * @description Select an action from a themed menu with selection, description, danger, and disabled states.
 */
import { useState } from 'react'
import { Dropdown, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const options = [
  { value: 'profile', label: 'View profile', description: 'Account details' },
  { value: 'share', label: 'Share', extra: '⌘S' },
  { value: 'archive', label: 'Archive', danger: true },
  { value: 'locked', label: 'Unavailable', disabled: true },
] as const

export default function Basic() {
  const [selected, setSelected] = useState<string | number>('profile')
  return (
    <View style={{ gap: 8 }}>
      <Dropdown
        options={options}
        selectedValue={selected}
        onSelect={(option) => setSelected(option.value)}
        showDivider
      >
        <Text className="rounded-lg border border-tsuki-border px-4 py-3 text-tsuki-foreground">
          Choose an action
        </Text>
      </Dropdown>
      <Text>Selected: {selected}</Text>
    </View>
  )
}
