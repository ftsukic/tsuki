/**
 * @title 纵向轮播
 * @description 使用纵向滑动，并将指示器放在右侧。
 */
import { Swipe, Text } from '@ftsukic/tsuki'

const slides = [
  { key: 'one', label: '第 1 张', color: '#1D2129' },
  { key: 'two', label: '第 2 张', color: '#4E5969' },
  { key: 'three', label: '第 3 张', color: '#2E2E30' },
]

export default function Vertical() {
  return (
    <Swipe vertical height={140} style={{ height: 140 }} classNames={{ root: 'rounded-xl' }}>
      {slides.map((slide) => (
        <Swipe.Item
          key={slide.key}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: slide.color,
          }}
        >
          <Text className="text-xl font-semibold text-tsuki-primary-foreground">{slide.label}</Text>
        </Swipe.Item>
      ))}
    </Swipe>
  )
}
