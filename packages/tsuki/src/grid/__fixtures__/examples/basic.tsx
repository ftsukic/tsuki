/**
 * @title 四列网格
 * @description 展示默认带边框的网格、文字、图标和按压计数。
 */
import { useState } from 'react'
import { Grid, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const entries = [
  { icon: '⌂', text: 'Home' },
  { icon: '⌕', text: '搜索' },
  { icon: '◉', text: '提醒' },
  { icon: '◎', text: '个人资料' },
]

export default function Basic() {
  const [count, setCount] = useState(0)
  return (
    <View style={{ gap: 10 }}>
      <Grid>
        {entries.map((entry) => (
          <Grid.Item
            key={entry.text}
            icon={entry.icon}
            text={entry.text}
            onPress={() => setCount((value) => value + 1)}
          />
        ))}
      </Grid>
      <Text className="text-tsuki-muted">已点击 {count} 次</Text>
    </View>
  )
}
