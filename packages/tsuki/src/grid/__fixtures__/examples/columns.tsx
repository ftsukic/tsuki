/**
 * @title 自定义列数与横向排列
 * @description 使用三列网格，并让图标与文字横向排列。
 */
import { Grid, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const entries = [
  { icon: '◫', text: 'Library' },
  { icon: '✓', text: '任务' },
  { icon: '▦', text: '日历' },
  { icon: '⚙', text: '设置' },
  { icon: '✉', text: '消息' },
  { icon: '⌂', text: 'Workspace' },
]

export default function Columns() {
  return (
    <View style={{ gap: 10 }}>
      <Text className="font-semibold text-tsuki-foreground">3 列 · 横向内容</Text>
      <Grid columnNum={3} direction="horizontal" bordered>
        {entries.map((entry) => (
          <Grid.Item key={entry.text} icon={entry.icon} text={entry.text} />
        ))}
      </Grid>
    </View>
  )
}
