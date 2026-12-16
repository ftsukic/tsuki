/**
 * @title 主题 Token 与语义插槽
 * @description 覆盖 Grid 尺寸、圆角以及根节点、图标、文字和徽标插槽。
 */
import { useState } from 'react'
import { ConfigProvider, Grid, Icon, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const entries = [
  { icon: '✓', text: '批准', badge: 12 },
  { icon: '✉', text: '回复', badge: true },
  { icon: '◫', text: '归档' },
  { icon: '◎', text: '静音' },
]

export default function Custom() {
  const [selected, setSelected] = useState('')
  return (
    <ConfigProvider
      theme={{
        components: {
          Grid: {
            paddingHorizontal: 10,
            paddingVertical: 14,
            iconSize: 22,
            fontSize: 13,
            lineHeight: 18,
            gap: 4,
            borderRadius: 14,
          },
        },
      }}
    >
      <View style={{ gap: 10 }}>
        <Text className="font-semibold text-tsuki-foreground">自定义 Token 与插槽</Text>
        <Grid
          columnNum={4}
          gutter={8}
          bordered={false}
          classNames={{ root: 'rounded-2xl bg-tsuki-surface p-2' }}
        >
          {entries.map((entry) => (
            <Grid.Item
              key={entry.text}
              icon={
                <Icon
                  name="InfoCircleOutlined"
                  size={22}
                  color={selected === entry.text ? '#722ED1' : '#86909C'}
                />
              }
              text={entry.text}
              badge={entry.badge}
              onPress={() => setSelected(entry.text)}
              classNames={{ root: 'rounded-2xl', text: 'font-semibold' }}
              styles={{
                icon: { marginBottom: 2 },
                text: { color: selected === entry.text ? '#722ED1' : undefined },
              }}
            />
          ))}
        </Grid>
        <Text className="text-tsuki-muted">
          {selected ? `已选择：${selected}` : '点击项目以突出显示。'}
        </Text>
      </View>
    </ConfigProvider>
  )
}
