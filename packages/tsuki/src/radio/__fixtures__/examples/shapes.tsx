/**
 * @title Shapes
 * @description Compares the dot, round, and square radio indicators.
 */
import { Space, Text, Radio } from '@ftsukic/tsuki'

export default function Shapes() {
  return (
    <Space direction="vertical" gap={12}>
      <Radio defaultChecked shape="dot">
        Dot
      </Radio>
      <Radio defaultChecked shape="round">
        Round
      </Radio>
      <Radio defaultChecked shape="square">
        Square
      </Radio>
      <Text>Choose the indicator shape that fits the surrounding form.</Text>
    </Space>
  )
}
