/**
 * @title 基础标签
 * @description 展示默认实心标签和常见语义色。
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function BasicTags() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Tag>主要</Tag>
      <Tag tone="success">成功</Tag>
      <Tag tone="warning">警告</Tag>
      <Tag tone="danger">危险</Tag>
      <Tag tone="neutral">中性</Tag>
    </View>
  )
}
