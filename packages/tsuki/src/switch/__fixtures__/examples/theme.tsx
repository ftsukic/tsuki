/**
 * @title 主题
 * @description 覆盖开关尺寸、轨道颜色，以及凹槽样式的滑块和加载颜色。
 */
import { ConfigProvider, Space, Switch } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <Space direction="vertical" gap={16}>
      <ConfigProvider
        theme={{
          semantic: { colorPrimary: '#7c3aed' },
          components: { Switch: { width: 56, height: 30, inactiveColor: '#c4b5fd' } },
        }}
      >
        <Switch defaultValue={false} />
      </ConfigProvider>
      <ConfigProvider
        theme={{
          components: {
            Switch: {
              inactiveColor: '#1D2230',
              inactiveThumbColor: '#343B4B',
              thumbColor: '#E5E6EB',
              loadingColor: '#A9AEB8',
            },
          },
        }}
      >
        <Space direction="horizontal" gap={12}>
          <Switch defaultValue={false} accessibilityLabel="凹槽样式开关" />
          <Switch loading defaultValue={false} accessibilityLabel="凹槽样式加载开关" />
        </Space>
      </ConfigProvider>
    </Space>
  )
}
