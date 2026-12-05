/**
 * @title Shapes
 * @description Compares square and round checkbox indicators.
 */
import { Checkbox, Space } from '@ftsukic/tsuki'

export default function Shapes() {
  return (
    <Space direction="vertical" gap={14}>
      <Checkbox defaultChecked shape="square">
        Square checkbox
      </Checkbox>
      <Checkbox defaultChecked shape="round">
        Round checkbox
      </Checkbox>
    </Space>
  )
}
