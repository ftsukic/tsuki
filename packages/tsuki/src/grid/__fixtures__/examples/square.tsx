/**
 * @title 正方形单元格
 * @description 通过宽高比让每个网格项保持正方形。
 */
import { Grid, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const entries = [
  { icon: '◫', text: '文件' },
  { icon: '✓', text: '任务' },
  { icon: '▦', text: '日程' },
  { icon: '⚙', text: '设置' },
  { icon: '◉', text: '提醒' },
  { icon: '✉', text: '收件箱' },
]

export default function Square() {
  return (
    <View style={{ gap: 10 }}>
      <Text className="font-semibold text-tsuki-foreground">正方形单元格</Text>
      <Grid columnNum={3} gutter={10} square bordered>
        {entries.map((entry) => (
          <Grid.Item key={entry.text} icon={entry.icon} text={entry.text} />
        ))}
      </Grid>
    </View>
  )
}
