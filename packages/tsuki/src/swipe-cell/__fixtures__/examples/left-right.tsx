/**
 * @title 分层与推开样式
 * @description 比较分层展开和推开样式，并在左右两侧配置操作。
 */
import { useState } from 'react'
import { Icon, SwipeCell, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function LeftRight() {
  const { semantic } = useTsukiTheme()
  const [status, setStatus] = useState('向任一方向滑动。')
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">{status}</Text>
      {(['layer', 'push'] as const).map((openStyleType) => (
        <SwipeCell
          key={openStyleType}
          className="rounded-xl border border-tsuki-border"
          closeOnActionPress
          openStyleType={openStyleType}
          leftActions={[
            {
              key: 'restore',
              text: '恢复',
              color: 'primary',
              onPress: () => setStatus('已恢复'),
            },
          ]}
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
              width: 88,
              color: 'warning',
              onPress: () => setStatus('已标记为未读'),
            },
            {
              key: 'delete',
              text: '删除',
              icon: <Icon name="CloseOutlined" size={16} color={semantic.colorPrimaryForeground} />,
              width: 80,
              color: 'danger',
              onPress: () => setStatus('已删除'),
            },
          ]}
        >
          <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
            <Text className="text-tsuki-foreground">
              {openStyleType === 'layer' ? '分层' : '推开'}样式
            </Text>
            <Text className="text-tsuki-muted">向左滑动以分层展开操作，或推开内容显示菜单</Text>
          </View>
        </SwipeCell>
      ))}
    </View>
  )
}
