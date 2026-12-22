/**
 * @title 全选操作
 * @description 通过分组 ref 全选、清空或反选已注册的子项。
 */
import { useRef, useState } from 'react'
import { Button, Checkbox, CheckboxGroup, Space, Text } from '@ftsukic/tsuki'
import type { CheckboxGroupRef, CheckboxValue } from '@ftsukic/tsuki'

export default function ToggleAll() {
  const groupRef = useRef<CheckboxGroupRef>(null)
  const [value, setValue] = useState<CheckboxValue[]>(['email'])

  return (
    <Space direction="vertical" gap={12}>
      <CheckboxGroup ref={groupRef} value={value} onChange={setValue}>
        <Checkbox value="email">邮件通知</Checkbox>
        <Checkbox value="push">推送通知</Checkbox>
        <Checkbox value="sms" disabled>
          短信通知
        </Checkbox>
      </CheckboxGroup>
      <Space gap={8}>
        <Button size="small" onPress={() => groupRef.current?.toggleAll(true)}>
          全选
        </Button>
        <Button size="small" variant="outlined" onPress={() => groupRef.current?.toggleAll(false)}>
          清空
        </Button>
        <Button size="small" variant="ghost" onPress={() => groupRef.current?.toggleAll()}>
          反选
        </Button>
      </Space>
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
