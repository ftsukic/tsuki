/**
 * @title 说明与危险操作
 * @description 展示辅助说明和语义危险色。
 */
import { ActionSheet, Button } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Description() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        管理账户
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="账户设置"
        description="选择如何处理此账户。"
        actions={[
          { name: '切换账户', description: '在设备上保留此账户。' },
          {
            name: '移除账户',
            description: '此操作仅移除此设备上的访问权限。',
            destructive: true,
          },
        ]}
      />
    </>
  )
}
