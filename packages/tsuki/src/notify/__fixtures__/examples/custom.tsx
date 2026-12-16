/**
 * @title 自定义组合内容与主题令牌
 * @description 展示包含头像、发送者和摘要的通知横幅，并显式覆盖颜色。
 */
import { useState } from 'react'
import { Button, ConfigProvider, Notify, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

function MessageBanner() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%' }}>
      <Surface
        padding={0}
        className="h-10 w-10 items-center justify-center rounded-full bg-tsuki-primary-foreground"
      >
        <Text className="font-semibold text-tsuki-primary">林</Text>
      </Surface>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text className="font-semibold text-tsuki-primary-foreground">林梅</Text>
        <Text className="text-tsuki-primary-foreground" numberOfLines={1}>
          能否在 18:00 前帮忙检查发布清单？
        </Text>
      </View>
    </View>
  )
}

export default function Custom() {
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState<'card' | 'override'>('card')

  const show = (nextMode: 'card' | 'override') => {
    setMode(nextMode)
    setVisible(true)
  }

  return (
    <ConfigProvider
      theme={{
        components: {
          Notify: {
            paddingHorizontal: 20,
            paddingVertical: 12,
            fontSize: 15,
            lineHeight: 22,
            duration: 4000,
            animationDuration: 260,
          },
        },
      }}
    >
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button size="small" onPress={() => show('card')}>
            显示消息横幅
          </Button>
          <Button size="small" variant="secondary" onPress={() => show('override')}>
            显示颜色覆盖
          </Button>
        </View>
        <Text className="text-tsuki-muted">组合子节点会按原样渲染；向上滑动即可关闭通知。</Text>
        <Notify
          visible={visible}
          onVisibleChange={setVisible}
          type={mode === 'card' ? 'primary' : 'success'}
          color={mode === 'override' ? '#ffffff' : undefined}
          backgroundColor={mode === 'override' ? '#0B6E1F' : undefined}
          classNames={{ root: 'rounded-b-2xl' }}
          styles={{ content: { paddingVertical: 2 } }}
        >
          {mode === 'card' ? (
            <MessageBanner />
          ) : (
            <Text className="font-semibold text-tsuki-primary-foreground">
              显式设置的 color 和 backgroundColor 会覆盖成功类型的颜色。
            </Text>
          )}
        </Notify>
      </View>
    </ConfigProvider>
  )
}
