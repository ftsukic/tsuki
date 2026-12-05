/**
 * @title Custom class
 * @description Applies semantic surface, border, and foreground classes in either color scheme.
 */
import { Surface, Text } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Surface className="bg-tsuki-surface-elevated rounded-xl p-6 border border-tsuki-primary">
      <Text className="text-tsuki-foreground">NativeWind 主题表面</Text>
    </Surface>
  )
}
