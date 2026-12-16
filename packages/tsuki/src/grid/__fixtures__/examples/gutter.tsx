/**
 * @title 带徽标的间距卡片
 * @description 展示带间距的圆角卡片，以及圆点、数字和 99+ 徽标。
 */
import { Grid, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const entries = [
  { icon: '✉', text: '消息', badge: 120 },
  { icon: '◉', text: '提醒', badge: true },
  { icon: '✓', text: '任务', badge: 5 },
  { icon: '▦', text: '日历' },
  { icon: '◫', text: '文件', badge: '新' },
  { icon: '◎', text: '个人资料', badge: 0 },
]

export default function Gutter() {
  return (
    <View style={{ gap: 10 }}>
      <Text className="font-semibold text-tsuki-foreground">间距卡片与徽标</Text>
      <Grid columnNum={3} gutter={12} bordered>
        {entries.map((entry) => (
          <Grid.Item key={entry.text} icon={entry.icon} text={entry.text} badge={entry.badge} />
        ))}
      </Grid>
    </View>
  )
}
