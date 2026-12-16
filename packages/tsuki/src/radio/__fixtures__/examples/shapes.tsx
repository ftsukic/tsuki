/**
 * @title 形状
 * @description 比较圆点、圆形和方形单选框指示器。
 */
import { Space, Text, Radio } from '@ftsukic/tsuki'

export default function Shapes() {
  return (
    <Space direction="vertical" gap={12}>
      <Radio defaultChecked shape="dot">
        圆点
      </Radio>
      <Radio defaultChecked shape="round">
        圆形
      </Radio>
      <Radio defaultChecked shape="square">
        方形
      </Radio>
      <Text>根据表单风格选择合适的指示器形状。</Text>
    </Space>
  )
}
