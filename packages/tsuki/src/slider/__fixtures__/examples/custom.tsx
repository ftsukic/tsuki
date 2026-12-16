/**
 * @title 主题与自定义滑块
 * @description 自定义颜色、Slider Token、语义插槽、刻度和滑块内容。
 */
import { useState } from 'react'
import { ConfigProvider, Slider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Custom() {
  const [value, setValue] = useState(50)
  return (
    <ConfigProvider
      theme={{
        components: {
          Slider: {
            railHeight: 6,
            thumbSize: 28,
            touchHeight: 44,
            markSize: 6,
            markFontSize: 13,
            markLineHeight: 18,
          },
        },
      }}
    >
      <View style={{ gap: 16 }}>
        <Text>自定义滑块内容：{value}</Text>
        <Slider
          accessibilityLabel="自定义滑块"
          value={value}
          onChange={setValue}
          color="#00B42A"
          trackColor="#E5E6EB"
          marks={{ 0: '0', 50: '50', 100: '100' }}
          styles={{
            root: { paddingBottom: 30 },
            rail: { borderRadius: 3 },
            track: { borderRadius: 3 },
            thumb: { borderColor: '#00B42A', borderWidth: 2 },
            mark: { backgroundColor: '#00B42A' },
            markLabel: { color: '#00B42A' },
          }}
          renderThumb={({ value: thumbValue }) => (
            <Text style={{ fontSize: 10, lineHeight: 12 }}>{Math.round(thumbValue)}</Text>
          )}
        />
      </View>
    </ConfigProvider>
  )
}
