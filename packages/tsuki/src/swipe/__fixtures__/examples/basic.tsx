/**
 * @title 基础轮播与命令式切换
 * @description 在三张幻灯片间滑动，并通过 ref 调用 prev、next 和 swipeTo。
 */
import { useRef } from 'react'
import { Button, Swipe, Text } from '@ftsukic/tsuki'
import type { SwipeRef } from '@ftsukic/tsuki'
import { View } from 'react-native'

const slides = [
  { key: 'one', label: '1', color: '#165DFF' },
  { key: 'two', label: '2', color: '#00B42A' },
  { key: 'three', label: '3', color: '#FF7D00' },
]

export default function Basic() {
  const ref = useRef<SwipeRef>(null)
  return (
    <View style={{ gap: 12 }}>
      <Swipe ref={ref} style={{ height: 140 }} classNames={{ root: 'rounded-xl' }}>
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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button size="small" variant="secondary" onPress={() => ref.current?.prev()}>
          上一张
        </Button>
        <Button size="small" variant="secondary" onPress={() => ref.current?.next()}>
          下一张
        </Button>
        <Button size="small" variant="outlined" onPress={() => ref.current?.swipeTo(0)}>
          跳至第 1 张
        </Button>
        <Button size="small" variant="outlined" onPress={() => ref.current?.swipeTo(2)}>
          跳至第 3 张
        </Button>
      </View>
      <Text className="text-tsuki-muted">左右滑动或使用下方按钮切换；轮播到末尾后会回到开头。</Text>
    </View>
  )
}
