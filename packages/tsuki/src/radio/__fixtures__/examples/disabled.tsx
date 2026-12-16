/**
 * @title 禁用状态
 * @description 禁用单个单选项或整个选项组。
 */
import { useState } from 'react'
import { Radio, RadioGroup, Space, Text } from '@ftsukic/tsuki'
import type { RadioValue } from '@ftsukic/tsuki'

export default function Disabled() {
  const [value, setValue] = useState<RadioValue>('standard')

  return (
    <Space direction="vertical" gap={16}>
      <RadioGroup value={value} onChange={setValue}>
        <Radio value="standard">标准配送</Radio>
        <Radio value="express" disabled>
          加急配送（暂不可用）
        </Radio>
      </RadioGroup>
      <RadioGroup defaultValue="locked" disabled>
        <Radio value="locked">所有选项均已禁用</Radio>
        <Radio value="other">其他选项</Radio>
      </RadioGroup>
      <Text>配送方式：{value === 'standard' ? '标准配送' : '加急配送'}</Text>
    </Space>
  )
}
