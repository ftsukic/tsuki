/**
 * @title 主题 Token
 * @description 覆盖单选框尺寸、间距和选中动画。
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
          <Radio value="comfortable">宽松</Radio>
          <Radio value="compact">紧凑</Radio>
        </RadioGroup>
        <Radio defaultChecked shape="square">
          独立单选框
        </Radio>
      </Space>
    </ConfigProvider>
  )
}
