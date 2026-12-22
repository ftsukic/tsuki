/**
 * @title 基础操作栏
 * @description 在固定于页面底部的操作栏中并排放置取消与保存按钮。
 */
import { ActionBar, Button, Surface, Text } from '@ftsukic/tsuki'

export default function Basic() {
  return (
    <Surface bordered padding={0} radius={12} style={{ height: 200, position: 'relative' }}>
      <Text className="p-4 text-tsuki-muted">编辑资料后保存更改。</Text>
      <ActionBar>
        <Button variant="secondary" style={{ flex: 1 }}>
          取消
        </Button>
        <Button style={{ flex: 1 }}>保存</Button>
      </ActionBar>
    </Surface>
  )
}
