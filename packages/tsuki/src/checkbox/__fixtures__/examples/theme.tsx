/**
 * @title 主题
 * @description 覆盖复选框尺寸、间距和语义主色。
 */
import { Checkbox, CheckboxGroup, ConfigProvider, Space } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#7c3aed' },
        components: { Checkbox: { size: 24, gap: 10, groupGap: 16, animationDuration: 220 } },
      }}
    >
      <Space direction="vertical" gap={16}>
        <Checkbox defaultChecked>独立复选框</Checkbox>
        <CheckboxGroup
          defaultValue={['email']}
          options={[
            { value: 'email', label: '邮件通知' },
            { value: 'push', label: '推送通知' },
          ]}
        />
      </Space>
    </ConfigProvider>
  )
}
