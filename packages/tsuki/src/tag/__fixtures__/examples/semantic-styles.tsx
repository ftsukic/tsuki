/**
 * @title 图标与语义样式
 * @description 添加前置图标，并自定义根节点、内容和图标样式槽位。
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SemanticStyles() {
  return (
    <View style={{ alignItems: 'flex-start', gap: 8 }}>
      <Tag
        icon={<View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffffff' }} />}
        classNames={{ root: 'bg-tsuki-success', content: 'font-semibold' }}
      >
        已同步
      </Tag>
    </View>
  )
}
