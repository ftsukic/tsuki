/**
 * @title 自定义类名
 * @description 设置 container 和 title 插槽类名，并分别应用根节点与插槽的原生样式。
 */

import { Cell } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Cell
      title="自定义插槽"
      description="水平间距由 container 插槽控制。"
      value="已配置"
      classNames={{ container: 'px-8', title: 'font-semibold text-tsuki-primary' }}
      style={{ borderRadius: 12 }}
      styles={{ container: { paddingVertical: 16 }, value: { fontWeight: '600' } }}
    />
  )
}
