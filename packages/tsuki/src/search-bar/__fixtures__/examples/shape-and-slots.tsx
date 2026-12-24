/**
 * @title 形状与自定义插槽
 * @description 比较圆角和方角搜索框，并自定义前缀、后缀、清除图标和语义样式。
 */
import { Icon, SearchBar, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SearchBarShapeAndSlotsExample() {
  return (
    <View style={{ gap: 12 }}>
      <SearchBar accessibilityLabel="圆角搜索" shape="round" placeholder="圆角搜索框" />
      <SearchBar
        accessibilityLabel="按商品编码搜索"
        placeholder="请输入商品编码"
        defaultValue="SKU-123"
        clearIcon={<Icon name="CloseOutlined" size={16} color="#165DFF" accessible={false} />}
        prefix={<Icon name="SearchOutlined" size={16} />}
        suffix={<Text>SKU</Text>}
        styles={{ container: { backgroundColor: '#f0f4ff' } }}
      />
    </View>
  )
}
