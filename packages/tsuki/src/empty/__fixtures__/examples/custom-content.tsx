/**
 * @title 自定义图片和内容
 * @description 调整插画尺寸，也可以传入自定义节点或隐藏图片。
 */
import { View } from 'react-native'
import { Empty } from '@ftsukic/tsuki'

export default function CustomContent() {
  return (
    <View style={{ gap: 12 }}>
      <Empty image="default" imageSize={96} description="紧凑插画，96 × 96" />
      <Empty image="search" imageSize={[160, 120]} description="横向插画，160 × 120" />
      <Empty
        image={
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#9DB6C8' }} />
        }
        imageSize={96}
        title="自定义插画"
        description="图片区域也可以放入自己的 React 节点。"
      />
      <Empty image={null} description="只需要说明文字时，可以隐藏插画。" />
    </View>
  )
}
