/**
 * @title 自定义内容
 * @description 将自定义内容区域与标准操作组合使用。
 */
import { ActionSheet, Button, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function CustomContent() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button variant="outlined" onPress={() => setVisible(true)}>
        打开自定义面板
      </Button>
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        title="导出选项"
        actions={[{ name: '导出为 PDF' }]}
      >
        <Text className="text-center text-tsuki-muted">
          报告共 12 页。请选择操作，或取消后返回。
        </Text>
      </ActionSheet>
    </>
  )
}
