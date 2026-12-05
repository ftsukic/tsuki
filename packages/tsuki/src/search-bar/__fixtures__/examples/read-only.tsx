/**
 * @title Read-only search entry
 * @description Use a non-editable search field as a button that opens another screen.
 */
import { SearchBar, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function SearchBarReadOnlyExample() {
  const [opened, setOpened] = useState(false)

  return (
    <View style={{ gap: 8 }}>
      <SearchBar
        accessibilityLabel="Choose a category"
        value="All categories"
        readOnly
        onPress={() => setOpened(true)}
      />
      <Text>{opened ? 'Category picker opened.' : 'Tap the field to choose.'}</Text>
    </View>
  )
}
