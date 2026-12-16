/**
 * @title 主题
 * @description 读取当前作用域解析出的 Button Token，并用于原生样式。
 */
import { Button, ConfigProvider, useTsukiTheme } from '@ftsukic/tsuki'

function ScopedButton() {
  const { components, semantic } = useTsukiTheme()
  return (
    <Button
      style={{
        height: components.Button.height,
        borderRadius: components.Button.borderRadius,
        backgroundColor: semantic.colorPrimary,
      }}
      styles={{ content: { color: semantic.colorPrimaryForeground } }}
    >
      主题内按钮
    </Button>
  )
}

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#6d28d9', colorPrimaryForeground: '#ffffff' },
        components: { Button: { height: 54, borderRadius: 16 } },
      }}
    >
      <ScopedButton />
    </ConfigProvider>
  )
}
