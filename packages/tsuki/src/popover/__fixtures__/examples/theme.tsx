/**
 * @title 主题与 NativeWind
 * @description 将语义令牌和 NativeWind 类名应用到 Popover 表面及文本插槽。
 */
import { Button, ConfigProvider, Popover } from '@ftsukic/tsuki'

export default function PopoverTheme() {
  return (
    <ConfigProvider
      theme={{
        semantic: {
          colorPrimary: '#7c3aed',
          colorSurfaceElevated: '#f5f3ff',
          colorBorder: '#a78bfa',
          colorForeground: '#312e81',
        },
      }}
    >
      <Popover
        asChild
        classNames={{ content: 'border-violet-400', text: 'font-medium' }}
        content="浮层表面会使用当前 ConfigProvider 的主题。"
      >
        <Button variant="outlined">打开主题菜单</Button>
      </Popover>
    </ConfigProvider>
  )
}
