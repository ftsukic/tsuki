/**
 * @title 主题令牌与语义槽位
 * @description 自定义 BottomBar 令牌、颜色、圆角、标签字重和徽标样式。
 */
import { useState } from 'react'
import { BottomBar, ConfigProvider, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const tabs = [
  { key: 'inbox', label: '收件箱', icon: '◫', badge: 2 },
  { key: 'tasks', label: '任务', icon: '✓', badge: true },
  { key: 'calendar', label: '日历', icon: '▦' },
  { key: 'settings', label: '设置', icon: '⚙' },
] as const

export default function Custom() {
  const [active, setActive] = useState<string>('inbox')
  return (
    <ConfigProvider
      theme={{
        components: {
          BottomBar: {
            height: 64,
            paddingHorizontal: 16,
            labelFontSize: 12,
            labelLineHeight: 16,
            iconSize: 24,
          },
        },
      }}
    >
      <Surface bordered padding={0} radius={12} style={{ height: 200, position: 'relative' }}>
        <View style={{ gap: 8, padding: 16, paddingBottom: 104 }}>
          <Text className="text-base font-semibold text-tsuki-foreground">自定义底部导航</Text>
          <Text className="text-tsuki-muted">放大的令牌、紫色选中态、调整后的圆角和槽位样式。</Text>
        </View>
        <BottomBar
          bordered={false}
          classNames={{ root: 'rounded-t-2xl' }}
          styles={{
            root: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
            content: { gap: 12 },
          }}
        >
          {tabs.map((tab) => (
            <BottomBar.Item
              key={tab.key}
              icon={tab.icon}
              label={tab.label}
              active={active === tab.key}
              onPress={() => setActive(tab.key)}
              badge={'badge' in tab ? tab.badge : undefined}
              activeColor="#722ED1"
              inactiveColor="#86909C"
              styles={{
                label: { fontWeight: '600' },
                badge: { backgroundColor: '#722ED1' },
              }}
            />
          ))}
        </BottomBar>
      </Surface>
    </ConfigProvider>
  )
}
