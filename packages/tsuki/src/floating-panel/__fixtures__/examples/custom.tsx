/**
 * @title 自定义页眉与主题
 * @description 自定义 FloatingPanel 令牌、语义插槽和页眉内容。
 */
import { ConfigProvider, FloatingPanel, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Custom() {
  const theme = useTsukiTheme()
  return (
    <ConfigProvider
      theme={{
        components: {
          FloatingPanel: {
            borderRadius: 24,
            headerHeight: 40,
            barWidth: 48,
            barHeight: 5,
            animationDuration: 320,
          },
        },
      }}
    >
      <View style={{ gap: 12 }}>
        <Text className="text-tsuki-foreground">自定义页眉、圆角和带内边距的内容。</Text>
        <View
          style={{
            position: 'relative',
            height: 340,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.semantic.colorBorder,
            backgroundColor: theme.semantic.colorFill,
            overflow: 'hidden',
          }}
        >
          <FloatingPanel
            testID="floating-panel-custom"
            anchors={[104, 184, 270]}
            defaultHeight={104}
            header={
              <View
                style={{
                  width: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: '#165DFF',
                  }}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: theme.semantic.colorPrimary,
                  }}
                >
                  自定义页眉
                </Text>
              </View>
            }
            classNames={{ root: 'border-2' }}
            styles={{
              root: { borderColor: '#BEDAFF' },
              content: { paddingHorizontal: 20 },
            }}
          >
            <View style={{ gap: 8, paddingVertical: 16 }}>
              <Text className="text-tsuki-foreground" style={{ fontSize: 16, fontWeight: '600' }}>
                主题面板
              </Text>
              <Text className="text-tsuki-muted">令牌、类名和语义插槽可与自定义页眉配合使用。</Text>
            </View>
          </FloatingPanel>
        </View>
      </View>
    </ConfigProvider>
  )
}
