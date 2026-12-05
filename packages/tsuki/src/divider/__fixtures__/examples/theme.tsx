/**
 * @title Theme
 * @description Uses ConfigProvider to make the theme-default divider thickness visibly larger.
 */

import { ConfigProvider, Divider, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Theme() {
  return (
    <ConfigProvider theme={{ components: { Divider: { thickness: 4 } } }}>
      <View style={{ gap: 10 }}>
        <Text>加粗的主题分隔线</Text>
        <Divider />
        <Text>颜色仍来自语义边框色</Text>
      </View>
    </ConfigProvider>
  )
}
