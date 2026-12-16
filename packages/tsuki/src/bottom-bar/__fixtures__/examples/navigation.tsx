/**
 * @title 带徽标的底部导航
 * @description 切换当前导航项，并控制红点、数字和 99+ 徽标的显示。
 */
import { useState } from 'react'
import { BottomBar, Button, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const tabs = [
  { key: 'home', label: '首页', icon: '⌂' },
  { key: 'messages', label: '消息', icon: '✉' },
  { key: 'alerts', label: '提醒', icon: '◉' },
  { key: 'profile', label: '个人资料', icon: '◎' },
] as const

export default function Navigation() {
  const [active, setActive] = useState<string>('home')
  const [showBadges, setShowBadges] = useState(true)
  const activeTab = tabs.find((tab) => tab.key === active) ?? tabs[0]

  return (
    <Surface bordered padding={0} radius={12} style={{ height: 220, position: 'relative' }}>
      <View style={{ gap: 10, padding: 16, paddingBottom: 96 }}>
        <Text className="text-base font-semibold text-tsuki-foreground">
          当前导航项：{activeTab.label}
        </Text>
        <Text className="text-tsuki-muted">消息显示 99+，提醒显示红点，个人资料显示数字徽标。</Text>
        <Button size="small" variant="secondary" onPress={() => setShowBadges((value) => !value)}>
          {showBadges ? '隐藏徽标' : '显示徽标'}
        </Button>
      </View>
      <BottomBar>
        {tabs.map((tab) => (
          <BottomBar.Item
            key={tab.key}
            icon={tab.icon}
            label={tab.label}
            active={active === tab.key}
            onPress={() => setActive(tab.key)}
            badge={
              tab.key === 'messages'
                ? showBadges
                  ? 120
                  : 0
                : tab.key === 'alerts'
                  ? showBadges
                  : tab.key === 'profile'
                    ? showBadges
                      ? 4
                      : 0
                    : undefined
            }
          />
        ))}
      </BottomBar>
    </Surface>
  )
}
