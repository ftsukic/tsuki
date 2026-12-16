/**
 * @title 主题
 * @description 在原生样式中读取局部解析后的 Input 高度和圆角。
 */
import { ConfigProvider, Input, useTsukiTheme } from '@ftsukic/tsuki'

function ScopedInput() {
  const { components, semantic } = useTsukiTheme()
  return (
    <Input
      accessibilityLabel="已应用主题的输入框"
      placeholder="局部主题输入框"
      style={{
        height: components.Input.height,
        borderRadius: components.Input.borderRadius,
        borderColor: semantic.colorPrimary,
      }}
    />
  )
}

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#6d28d9' },
        components: { Input: { height: 52, borderRadius: 14 } },
      }}
    >
      <ScopedInput />
    </ConfigProvider>
  )
}
