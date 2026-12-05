/**
 * @title Theme tokens
 * @description Overrides the ActionSheet panel, action row size, and cancel gap.
 */
import { ActionSheet, Button, ConfigProvider } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Theme() {
  const [visible, setVisible] = useState(false)
  return (
    <ConfigProvider
      theme={{
        semantic: {
          colorForeground: '#0f172a',
          colorMuted: '#475569',
          colorBorder: '#cbd5e1',
        },
        components: {
          ActionSheet: {
            backgroundColor: '#f8fafc',
            borderRadius: 24,
            itemMinHeight: 60,
            cancelGap: 12,
            animationDuration: 280,
          },
        },
      }}
    >
      <Button variant="outlined" onPress={() => setVisible(true)}>
        Show themed ActionSheet
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="Themed panel"
        actions={[{ name: 'Continue' }, { name: 'Choose another action' }]}
      />
    </ConfigProvider>
  )
}
