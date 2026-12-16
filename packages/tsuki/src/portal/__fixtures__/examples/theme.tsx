/**
 * @title 主题桥接
 * @description 在 root Host 中解析调用方 ConfigProvider 的主题。
 */
import { useState } from 'react'
import { Button, ConfigProvider, Portal, Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'

function ThemeLabel() {
  const theme = useTsukiTheme()
  return (
    <Text>
      Portal 主题：{{ light: '浅色', dark: '深色' }[theme.scheme]} / {theme.semantic.colorPrimary}
    </Text>
  )
}

export default function PortalTheme() {
  const [alternate, setAlternate] = useState(false)
  const [visible, setVisible] = useState(false)

  return (
    <ConfigProvider theme={{ semantic: { colorPrimary: alternate ? '#0e7490' : '#c026d3' } }}>
      <Button onPress={() => setVisible((value) => !value)}>
        {visible ? '隐藏主题 Portal' : '显示主题 Portal'}
      </Button>
      {visible ? (
        <Portal>
          <Surface className="absolute left-4 right-4 top-20 gap-3 p-4" bordered>
            <Button onPress={() => setAlternate((value) => !value)} size="small">
              切换 Portal 主题
            </Button>
            <ThemeLabel />
            <Button variant="outlined" onPress={() => setVisible(false)}>
              隐藏主题 Portal
            </Button>
          </Surface>
        </Portal>
      ) : null}
    </ConfigProvider>
  )
}
