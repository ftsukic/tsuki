/**
 * @title 密码输入
 * @description 使用 Input 内置的显隐切换，同时保留已输入的密码。
 */
import { Input } from '@ftsukic/tsuki'

export default function Password() {
  return (
    <Input
      accessibilityLabel="密码"
      autoCapitalize="none"
      placeholder="请输入密码"
      visibilityToggle
    />
  )
}
