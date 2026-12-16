/**
 * @title 圆形进度
 * @description 对比默认圆环与自定义直径、描边宽度和端点样式。
 */
import { Progress } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Circle() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
      <Progress type="circle" percentage={72} />
      <Progress type="circle" percentage={40} size={64} strokeWidth={4} />
      <Progress type="circle" percentage={90} size={56} strokeWidth={5} strokeLinecap="square" />
    </View>
  )
}
