/**
 * @title 常用空状态
 * @description 根据页面情况选择合适的插画和说明。
 */
import { View } from 'react-native'
import { Empty } from '@ftsukic/tsuki'

export default function Presets() {
  return (
    <View style={{ gap: 12 }}>
      <Empty image="default" description="这里还没有内容" />
      <Empty image="search" description="没有找到相关结果，换个关键词试试" />
      <Empty image="network" description="网络开小差了，请检查连接" />
      <Empty image="error" description="加载失败，请稍后重试" />
    </View>
  )
}
