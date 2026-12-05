import { Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title Item configuration and badges
 * @description Define tabs with items and show a dot or a numeric badge.
 */
export default function ItemModeExample() {
  return (
    <Tabs
      defaultValue="activity"
      items={[
        {
          value: 'activity',
          label: 'Activity',
          badge: true,
          children: <Text>Recent activity</Text>,
        },
        {
          value: 'messages',
          label: 'Messages',
          badge: 3,
          children: <Text>Three new messages</Text>,
        },
      ]}
    />
  )
}
