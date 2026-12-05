/**
 * @title Controlled search
 * @description Keep the query in application state and handle submitted text.
 */
import { SearchBar, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function SearchBarControlledExample() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')

  return (
    <View style={{ gap: 8 }}>
      <SearchBar
        accessibilityLabel="Search contacts"
        placeholder="Name or phone"
        value={query}
        onChange={setQuery}
        onSubmit={setSubmitted}
      />
      <Text>{submitted ? 'Last search: ' + submitted : 'Type and submit a query.'}</Text>
    </View>
  )
}
