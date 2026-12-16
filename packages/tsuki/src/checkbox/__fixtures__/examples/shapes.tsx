/**
 * @title 形状
 * @description 比较方形和圆形复选框指示框。
 */
import { Checkbox, Space } from '@ftsukic/tsuki'

export default function Shapes() {
  return (
    <Space direction="vertical" gap={14}>
      <Checkbox defaultChecked shape="square">
        方形复选框
      </Checkbox>
      <Checkbox defaultChecked shape="round">
        圆形复选框
      </Checkbox>
    </Space>
  )
}
