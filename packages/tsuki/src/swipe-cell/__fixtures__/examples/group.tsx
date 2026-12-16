/**
 * @title SwipeCellGroup 分组
 * @description 将多行分组，打开其中一行时会关闭组内其他已打开的行。
 */
import { SwipeCell, SwipeCellGroup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const rows = ['第一行', '第二行', '第三行']

export default function Group() {
  return (
    <SwipeCellGroup className="overflow-hidden rounded-xl border border-tsuki-border">
      {rows.map((row, index) => (
        <SwipeCell
          key={row}
          className={index > 0 ? 'border-t border-tsuki-border' : undefined}
          rightActions={[{ key: 'delete', text: '删除', color: 'danger' }]}
        >
          <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
            <Text className="text-tsuki-foreground">{row}</Text>
            <Text className="text-tsuki-muted">同一时间仅保持一行展开</Text>
          </View>
        </SwipeCell>
      ))}
    </SwipeCellGroup>
  )
}
