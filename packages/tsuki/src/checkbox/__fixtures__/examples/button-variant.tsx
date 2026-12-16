/**
 * @title 按钮样式
 * @description 以等宽分栏展示实心和描边按钮选择样式。
 */
import { useState } from 'react'
import { CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxValue } from '@ftsukic/tsuki'

const options = [
  { value: 'all', label: '全部' },
  { value: 'mentions', label: '提及我的内容' },
  { value: 'none', label: '不接收' },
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
      <Text>
        已选：
        {value
          .map((item) =>
            item === 'all' ? '全部' : item === 'mentions' ? '提及我的内容' : '不接收',
          )
          .join('、') || '无'}
      </Text>
    </Space>
  )
}
