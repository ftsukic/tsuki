/**
 * @title 语义样式与主题令牌
 * @description 应用局部 Progress 令牌、指定颜色和命名样式槽位。
 */
import { ConfigProvider, Progress, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: {
          Progress: {
            height: 10,
            circleSize: 96,
            circleStrokeWidth: 8,
            pivotFontSize: 12,
            pivotLineHeight: 18,
            animationDuration: 320,
          },
        },
      }}
    >
      <View style={{ gap: 18 }}>
        <Progress
          percentage={68}
          color="#722ED1"
          trackColor="#F0E8FF"
          classNames={{ track: 'rounded-full' }}
          styles={{ pivotText: { fontWeight: '700' } }}
        />
        <Progress
          type="circle"
          percentage={56}
          status="success"
          classNames={{ circle: 'rounded-full bg-tsuki-fill' }}
          styles={{ pivot: { padding: 6 } }}
        />
        <Text className="text-tsuki-muted">局部令牌会放大进度条、圆环和标签。</Text>
      </View>
    </ConfigProvider>
  )
}
