/**
 * @title 前置内容
 * @description 在标题前放置图标，并在右侧显示数值。
 */

import { Cell, Icon } from '@ftsukic/tsuki'

export default function Leading() {
  return <Cell leading={<Icon name="InfoCircleOutlined" />} title="存储空间" trailing="2 GB" />
}
