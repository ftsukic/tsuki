/**
 * @title 返回与操作
 * @description 添加带文字的返回按钮和右侧自定义操作。
 */
import { Button, Navbar } from '@ftsukic/tsuki'

export default function BackActions() {
  return (
    <Navbar
      title="个人资料"
      showBack
      backText="返回"
      onBack={() => undefined}
      rightContent={<Button variant="link">编辑</Button>}
    />
  )
}
