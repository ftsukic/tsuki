/**
 * @title 半选状态
 * @description 展示带减号图标的复选框混合状态。
 */
import { Checkbox, Space, Text } from '@ftsukic/tsuki'

export default function Indeterminate() {
  return (
    <Space direction="vertical" gap={10}>
      <Checkbox checked={false} indeterminate>
        已选择部分权限
      </Checkbox>
      <Text>无障碍选中状态为 mixed（部分选中）。</Text>
    </Space>
  )
}
