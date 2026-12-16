/**
 * @title 基础用法
 * @description 对比默认表面容器与自定义底色和大圆角的表面。
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const { semantic } = useTsukiTheme()

  return (
    <View style={{ gap: 12 }}>
      <Surface gap={6}>
        <Text style={{ color: semantic.colorForeground, fontSize: 16, fontWeight: '600' }}>
          默认表面容器
        </Text>
        <Text style={{ color: semantic.colorMuted }}>
          自动适配浅色或深色主题表面色，并使用默认圆角和内边距。
        </Text>
        <Text style={{ color: semantic.colorMuted, fontSize: 12 }}>
          辅助信息 · 更新于今天 09:30
        </Text>
      </Surface>
      <Surface background={semantic.colorSurfaceElevated} radius={20} bordered gap={6}>
        <Text style={{ color: semantic.colorForeground, fontSize: 16, fontWeight: '600' }}>
          自定义表面
        </Text>
        <Text style={{ color: semantic.colorMuted }}>
          使用语义底色和 20dp 圆角，轻松调整容器外观。
        </Text>
      </Surface>
    </View>
  )
}
