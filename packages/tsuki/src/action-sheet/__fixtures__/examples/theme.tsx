/**
 * @title 主题令牌
 * @description 覆盖 ActionSheet 面板、操作行尺寸和取消按钮间距。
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
        显示主题操作面板
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="主题面板"
        actions={[{ name: '继续' }, { name: '选择其他操作' }]}
      />
    </ConfigProvider>
  )
}
