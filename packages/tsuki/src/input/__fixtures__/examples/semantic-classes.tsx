/**
 * @title Input 语义样式
 * @description 分别使用工具类和原生样式设置根节点与 TextInput 插槽。
 */

import { Input } from '@ftsukic/tsuki'

export default function InputSemanticClassesExample() {
  return (
    <Input
      accessibilityLabel="搜索"
      className="border-tsuki-primary"
      classNames={{ input: 'text-tsuki-foreground placeholder:text-tsuki-muted' }}
      placeholder="搜索项目"
      style={{ maxWidth: 360 }}
      styles={{ input: { letterSpacing: 0.1 } }}
    />
  )
}
