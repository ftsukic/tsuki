/**
 * @title Custom Class
 * @description Styles the container and title slots, then applies root and slot native styles.
 */

import { Cell } from '@ftsukic/tsuki'

export default function CustomClass() {
  return (
    <Cell
      title="Custom slots"
      description="水平间距由 container 插槽控制。"
      value="已配置"
      classNames={{ container: 'px-8', title: 'font-semibold text-tsuki-primary' }}
      style={{ borderRadius: 12 }}
      styles={{ container: { paddingVertical: 16 }, value: { fontWeight: '600' } }}
    />
  )
}
