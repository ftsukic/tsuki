/**
 * @title Indeterminate
 * @description Shows a mixed checkbox state with the minus mark.
 */
import { Checkbox, Space, Text } from '@ftsukic/tsuki'

export default function Indeterminate() {
  return (
    <Space direction="vertical" gap={10}>
      <Checkbox checked={false} indeterminate>
        Some permissions selected
      </Checkbox>
      <Text>The accessibility checked value is mixed.</Text>
    </Space>
  )
}
