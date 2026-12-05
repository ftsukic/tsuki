/**
 * @title Theme Bridge
 * @description Resolves the calling ConfigProvider theme inside the root Host.
 */
import { useState } from 'react'
import { Button, ConfigProvider, Portal, Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'

function ThemeLabel() {
  const theme = useTsukiTheme()
  return (
    <Text>
      Portal theme: {theme.scheme} / {theme.semantic.colorPrimary}
    </Text>
  )
}

export default function PortalTheme() {
  const [alternate, setAlternate] = useState(false)
  const [visible, setVisible] = useState(false)

  return (
    <ConfigProvider theme={{ semantic: { colorPrimary: alternate ? '#0e7490' : '#c026d3' } }}>
      <Button onPress={() => setVisible((value) => !value)}>
        {visible ? 'Hide themed Portal' : 'Show themed Portal'}
      </Button>
      {visible ? (
        <Portal>
          <Surface className="absolute left-4 right-4 top-20 gap-3 p-4" bordered>
            <Button onPress={() => setAlternate((value) => !value)} size="small">
              Switch Portal theme
            </Button>
            <ThemeLabel />
            <Button variant="outlined" onPress={() => setVisible(false)}>
              Hide themed Portal
            </Button>
          </Surface>
        </Portal>
      ) : null}
    </ConfigProvider>
  )
}
