import { ConfigProvider, Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title Theme and semantic styles
 * @description Use semantic colors from ConfigProvider and style the tab list and panel.
 */
export default function TabsThemeExample() {
  return (
    <ConfigProvider theme={{ semantic: { colorPrimary: '#7c3aed' } }}>
      <Tabs
        defaultValue="profile"
        styles={{ tabList: { marginBottom: 4 }, panel: { paddingHorizontal: 12 } }}
        items={[
          { value: 'profile', label: 'Profile', children: <Text>Profile settings</Text> },
          { value: 'privacy', label: 'Privacy', children: <Text>Privacy settings</Text> },
        ]}
      />
    </ConfigProvider>
  )
}
