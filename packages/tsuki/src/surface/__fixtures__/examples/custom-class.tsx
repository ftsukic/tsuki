/**
 * @title 自定义类名
 * @description 在不同配色模式下应用语义表面、边框和前景类名。
 */
import { Surface, Text } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Surface className="bg-tsuki-surface-elevated rounded-xl p-6 border border-tsuki-primary">
      <Text className="text-tsuki-foreground">NativeWind 主题表面</Text>
    </Surface>
  )
}
