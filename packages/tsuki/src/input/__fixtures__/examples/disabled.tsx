/**
 * @title 禁用状态
 * @description 展示不可编辑的 Input 及其当前内容。
 */
import { Input } from '@ftsukic/tsuki'

export default function Disabled() {
  return <Input accessibilityLabel="已锁定的账号" disabled value="只读内容" />
}
