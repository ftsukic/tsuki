/**
 * @title Ref 控制与自定义主题
 * @description 使用 ref 打开和关闭行，并覆盖 SwipeCell 令牌和语义插槽。
 */
import { useRef } from 'react'
import { Button, ConfigProvider, SwipeCell, Text, useTsukiTheme } from '@ftsukic/tsuki'
import type { SwipeCellRef } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Custom() {
  const ref = useRef<SwipeCellRef>(null)
  const theme = useTsukiTheme()
  return (
    <ConfigProvider
      theme={{
        components: {
          SwipeCell: {
            actionMinWidth: 88,
            actionPaddingHorizontal: 20,
            actionFontSize: 14,
            actionLineHeight: 20,
            animationDuration: 160,
          },
        },
      }}
    >
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button size="small" variant="secondary" onPress={() => ref.current?.open('right')}>
            打开
          </Button>
          <Button size="small" variant="outlined" onPress={() => ref.current?.close()}>
            关闭
          </Button>
        </View>
        <SwipeCell
          ref={ref}
          closeOnActionPress
          classNames={{
            root: 'rounded-xl',
            content: 'bg-tsuki-surface-elevated',
            actionLabel: 'font-semibold',
          }}
          styles={{
            root: { borderWidth: 1, borderColor: theme.semantic.colorBorder },
            actionLabel: { color: theme.semantic.colorPrimaryForeground },
          }}
          rightActions={[
            {
              key: 'archive',
              text: '归档',
              backgroundColor: theme.semantic.colorWarning,
              onPress: () => undefined,
            },
            { key: 'delete', text: '删除', color: 'danger', onPress: () => undefined },
          ]}
        >
          <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
            <Text className="text-tsuki-foreground">主题滑动行</Text>
            <Text className="text-tsuki-muted">通过命令式 ref 打开或关闭</Text>
          </View>
        </SwipeCell>
      </View>
    </ConfigProvider>
  )
}
