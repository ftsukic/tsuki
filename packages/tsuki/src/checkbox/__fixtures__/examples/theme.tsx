/**
 * @title Theme
 * @description Overrides checkbox size, spacing, and the primary semantic color.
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
        <Checkbox defaultChecked>Standalone</Checkbox>
        <CheckboxGroup
          defaultValue={['email']}
          options={[
            { value: 'email', label: 'Email' },
            { value: 'push', label: 'Push' },
          ]}
        />
      </Space>
    </ConfigProvider>
  )
}
