/**
 * @title 组合布局
 * @description 组合带自定义标题和附加内容的行。
 */

import { Cell, Icon, Text } from '@ftsukic/tsuki'

export default function Composition() {
  return (
    <Cell
      title={<Text className="font-bold">存储空间</Text>}
      trailing={<Icon name="InfoCircleOutlined" />}
    />
  )
}
