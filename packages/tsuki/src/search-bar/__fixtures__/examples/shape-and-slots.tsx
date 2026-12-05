/**
 * @title Shape and custom slots
 * @description Compare rounded and square bars with custom prefix, suffix, and semantic styles.
 */
import { Icon, SearchBar, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SearchBarShapeAndSlotsExample() {
  return (
    <View style={{ gap: 12 }}>
      <SearchBar accessibilityLabel="Round search" shape="round" placeholder="Rounded search" />
      <SearchBar
        accessibilityLabel="Search by item code"
        placeholder="Item code"
        prefix={<Icon name="SearchOutlined" size={16} />}
        suffix={<Text>SKU</Text>}
        styles={{ container: { backgroundColor: '#f0f4ff' } }}
      />
    </View>
  )
}
