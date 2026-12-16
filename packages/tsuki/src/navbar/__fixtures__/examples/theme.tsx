/**
 * @title 主题
 * @description 自定义 Navbar 尺寸，并使用其主题范围内的语义颜色。
 */
import { ConfigProvider, Navbar } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#7c3aed' },
        components: { Navbar: { height: 52, horizontalPadding: 20, titleFontSize: 18 } },
      }}
    >
      <Navbar title="主题示例页面" showBack backText="返回" onBack={() => undefined} />
    </ConfigProvider>
  )
}
