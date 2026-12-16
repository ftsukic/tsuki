/**
 * @title 选项菜单
 * @description 从主题菜单中选择操作，展示选中项、说明、危险和禁用状态。
 */
import { useState } from 'react'
import { Dropdown, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const options = [
  { value: 'profile', label: '查看个人资料', description: '账户详情' },
  { value: 'share', label: '分享', extra: '⌘S' },
  { value: 'archive', label: '归档', danger: true },
  { value: 'locked', label: '不可用', disabled: true },
] as const

export default function Basic() {
  const [selected, setSelected] = useState<string | number>('profile')
  return (
    <View style={{ gap: 8 }}>
      <Dropdown
        options={options}
        selectedValue={selected}
        onSelect={(option) => setSelected(option.value)}
        showDivider
      >
        <Text className="rounded-lg border border-tsuki-border px-4 py-3 text-tsuki-foreground">
          选择操作
        </Text>
      </Dropdown>
      <Text>当前选中：{options.find((option) => option.value === selected)?.label}</Text>
    </View>
  )
}
