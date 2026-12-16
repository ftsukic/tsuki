/**
 * @title 按钮样式
 * @description 将单选项显示为等宽按钮行。
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function ButtonVariant() {
  const [value, setValue] = useState<RadioValue>('monthly')

  return (
    <Space direction="vertical" gap={12}>
      <RadioGroup
        value={value}
        onChange={setValue}
        direction="horizontal"
        variant="button"
        buttonVariant="outlined"
        buttonLayout="equal"
        buttonColumns={3}
      >
        <Radio value="monthly">按月订阅</Radio>
        <Radio value="yearly">按年订阅</Radio>
        <Radio value="lifetime">终身订阅</Radio>
      </RadioGroup>
      <Text>
        订阅方案：{value === 'monthly' ? '按月订阅' : value === 'yearly' ? '按年订阅' : '终身订阅'}
      </Text>
    </Space>
  )
}
