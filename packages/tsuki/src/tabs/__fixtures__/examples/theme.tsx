import { ConfigProvider, Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title 主题与语义样式
 * @description 使用 ConfigProvider 提供的语义色，并设置标签列表和面板样式。
 */
export default function TabsThemeExample() {
  return (
    <ConfigProvider theme={{ semantic: { colorPrimary: '#7c3aed' } }}>
      <Tabs
        defaultValue="profile"
        styles={{ tabList: { marginBottom: 4 }, panel: { paddingHorizontal: 12 } }}
        items={[
          { value: 'profile', label: '个人资料', children: <Text>个人资料设置</Text> },
          { value: 'privacy', label: '隐私', children: <Text>隐私设置</Text> },
        ]}
      />
    </ConfigProvider>
  )
}
