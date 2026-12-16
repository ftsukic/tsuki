/**
 * @title 复选框分组
 * @description 管理多个复选框子项的选中值。
 */
import { useState } from 'react'
import { Checkbox, CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxValue } from '@ftsukic/tsuki'

export default function Group() {
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup direction="horizontal" value={value} onChange={setValue}>
        <Checkbox value="email">邮件通知</Checkbox>
        <Checkbox value="push">推送通知</Checkbox>
        <Checkbox value="sms">短信通知</Checkbox>
      </CheckboxGroup>
      <Text>
        已选：
        {value
          .map((item) =>
            item === 'email' ? '邮件通知' : item === 'push' ? '推送通知' : '短信通知',
          )
          .join('、') || '无'}
      </Text>
    </Space>
  )
}
