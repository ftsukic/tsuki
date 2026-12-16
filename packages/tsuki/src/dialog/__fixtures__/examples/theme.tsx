/**
 * @title 对话框主题
 * @description 在局部作用域覆盖 Dialog 组件令牌和共享语义颜色。
 */
import { Button, ConfigProvider, Dialog } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function DialogThemeExample() {
  const [visible, setVisible] = useState(false)
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#7c3aed' },
        components: { Dialog: { width: 300, borderRadius: 20, contentPadding: 24 } },
      }}
    >
      <Button onPress={() => setVisible(true)}>显示主题对话框</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="主题对话框"
        message="主题令牌取自最近的 ConfigProvider。"
        showCancelButton
      />
    </ConfigProvider>
  )
}
