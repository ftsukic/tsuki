/**
 * @title 自定义类名
 * @description 使用语义类构建包含标题、说明和提示标签的主题安全卡片。
 */
import { Surface, Text } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Surface className="bg-tsuki-surface-elevated rounded-2xl p-5 border border-tsuki-primary gap-2">
      <Text className="text-tsuki-foreground text-base font-semibold">主题安全的语义卡片</Text>
      <Text className="text-tsuki-muted">
        NativeWind 语义类会随浅色和深色主题切换表面、边框与文字颜色。
      </Text>
      <Text className="self-start rounded-full bg-tsuki-primary px-2 py-1 text-xs text-tsuki-primary-foreground">
        提示 · 语义类名
      </Text>
    </Surface>
  )
}
