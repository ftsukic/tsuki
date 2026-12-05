/**
 * @title Button variant
 * @description Uses the solid and outlined button selection styles in equal columns.
 */
import { useState } from 'react'
import { CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxValue } from '@ftsukic/tsuki'

const options = [
  { value: 'all', label: 'All' },
  { value: 'mentions', label: 'Mentions' },
  { value: 'none', label: 'None' },
]

export default function ButtonVariant() {
  const [value, setValue] = useState<CheckboxValue[]>(['mentions'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup
        options={options}
        value={value}
        variant="button"
        buttonVariant="outlined"
        buttonLayout="equal"
        buttonColumns={2}
        onChange={setValue}
      />
      <Text>Selected: {value.join(', ') || 'none'}</Text>
    </Space>
  )
}
