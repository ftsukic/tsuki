/**
 * @title 自动播放轮播
 * @description 每三秒自动切换，并在拖动时暂停。
 */
import { Swipe, Text } from '@ftsukic/tsuki'

const slides = [
  { key: 'a', label: '一', color: '#722ED1' },
  { key: 'b', label: '二', color: '#165DFF' },
  { key: 'c', label: '三', color: '#00B42A' },
]

export default function Autoplay() {
  return (
    <Swipe autoplay={3000} style={{ height: 140 }} classNames={{ root: 'rounded-xl' }}>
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
