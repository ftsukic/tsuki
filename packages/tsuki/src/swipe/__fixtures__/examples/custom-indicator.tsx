/**
 * @title 自定义页码指示器
 * @description 将默认圆点替换为定位显示的“1 / 4”计数器。
 */
import { Swipe, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const slides = [
  { key: 'a', label: '一', color: '#165DFF' },
  { key: 'b', label: '二', color: '#00B42A' },
  { key: 'c', label: '三', color: '#FF7D00' },
  { key: 'd', label: '四', color: '#722ED1' },
]

export default function CustomIndicator() {
  return (
    <Swipe
      style={{ height: 140 }}
      classNames={{ root: 'rounded-xl' }}
      renderIndicator={({ activeIndex, total }) => (
        <View
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            paddingHorizontal: 10,
            paddingVertical: 3,
            borderRadius: 999,
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
          }}
        >
          <Text className="text-xs font-semibold text-tsuki-primary-foreground">
            {activeIndex + 1} / {total}
          </Text>
        </View>
      )}
    >
      {slides.map((slide) => (
        <Swipe.Item
          key={slide.key}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: slide.color,
          }}
        >
          <Text className="text-3xl font-semibold text-tsuki-primary-foreground">
            {slide.label}
          </Text>
        </Swipe.Item>
      ))}
    </Swipe>
  )
}
