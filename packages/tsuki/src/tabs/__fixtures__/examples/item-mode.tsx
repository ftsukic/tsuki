import { Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title 选项配置与徽标
 * @description 通过 items 定义标签页，并显示红点或数字徽标。
 */
export default function ItemModeExample() {
  return (
    <Tabs
      defaultValue="activity"
      items={[
        {
          value: 'activity',
          label: '动态',
          badge: true,
          children: <Text>最近动态</Text>,
        },
        {
          value: 'messages',
          label: '消息',
          badge: 3,
          children: <Text>3 条新消息</Text>,
        },
      ]}
    />
  )
}
