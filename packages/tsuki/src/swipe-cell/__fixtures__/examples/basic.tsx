/**
 * @title 右滑操作
 * @description 使用默认的分层展开方式展示三个不同宽度的操作。
 */
import { useState } from 'react'
import { Icon, SwipeCell, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const { semantic } = useTsukiTheme()
  const [status, setStatus] = useState('向左滑动以显示操作。')
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">{status}</Text>
      <SwipeCell
        className="rounded-xl border border-tsuki-border"
        closeOnActionPress
        rightActions={[
          {
            key: 'pin',
            text: '置顶',
            width: 72,
            color: 'primary',
            onPress: () => setStatus('已置顶'),
          },
          {
            key: 'unread',
            text: '未读',
            icon: (
              <Icon name="InfoCircleOutlined" size={16} color={semantic.colorPrimaryForeground} />
            ),
            width: 96,
            color: 'warning',
            onPress: () => setStatus('已标记为未读'),
          },
          {
            key: 'delete',
            label: '删除',
            width: 80,
            color: 'danger',
            onPress: () => setStatus('已删除'),
          },
        ]}
      >
        <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
          <Text className="text-tsuki-foreground">团队公告</Text>
          <Text className="text-tsuki-muted">向左滑动查看更多操作</Text>
        </View>
      </SwipeCell>
    </View>
  )
}
