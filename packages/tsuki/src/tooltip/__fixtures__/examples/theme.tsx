/**
 * @title 主题与 NativeWind
 * @description 覆盖语义主题颜色和 Tooltip 气泡的内容插槽。
 */
import { Button, ConfigProvider, Tooltip } from '@ftsukic/tsuki'

export default function TooltipTheme() {
  return (
    <ConfigProvider
      theme={{ semantic: { colorForeground: '#1d4ed8', colorBackground: '#eff6ff' } }}
    >
      <Tooltip
        classNames={{ content: 'border border-blue-300', text: 'font-semibold' }}
        content="主题令牌和 NativeWind 类名会应用到气泡。"
        trigger="press"
        asChild
      >
        <Button variant="outlined">打开主题提示</Button>
      </Tooltip>
    </ConfigProvider>
  )
}
