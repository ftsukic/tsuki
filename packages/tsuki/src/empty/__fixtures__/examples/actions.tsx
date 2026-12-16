/**
 * @title 空状态操作
 * @description 在说明下方放置重试、刷新或创建操作。
 */
import { View } from 'react-native'
import { Button, Empty } from '@ftsukic/tsuki'

export default function Actions() {
  return (
    <View style={{ gap: 16 }}>
      <Empty image="network" description="网络开小差了，请检查连接">
        <Button onPress={() => undefined}>重试</Button>
      </Empty>
      <Empty image="error" description="内容暂时无法更新">
        <Button variant="secondary" onPress={() => undefined}>
          刷新
        </Button>
      </Empty>
      <Empty image="default" description="还没有创建任何项目">
        <Button onPress={() => undefined}>创建项目</Button>
      </Empty>
    </View>
  )
}
