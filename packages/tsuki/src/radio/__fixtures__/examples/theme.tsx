/**
 * @title Theme tokens
 * @description Overrides radio geometry, spacing, and selection animation.
 */
import { ConfigProvider, Radio, RadioGroup, Space } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        components: {
          Radio: { size: 24, dotSize: 12, gap: 10, groupGap: 16, animationDuration: 220 },
        },
      }}
    >
      <Space direction="vertical" gap={16}>
        <RadioGroup defaultValue="comfortable">
          <Radio value="comfortable">Comfortable</Radio>
          <Radio value="compact">Compact</Radio>
        </RadioGroup>
        <Radio defaultChecked shape="square">
          Standalone
        </Radio>
      </Space>
    </ConfigProvider>
  )
}
