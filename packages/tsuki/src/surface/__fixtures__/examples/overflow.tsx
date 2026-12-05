/**
 * @title Overflow
 * @description Compares hidden and visible overflow using colors from the active theme.
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Overflow() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Text>overflow hidden</Text>
        <Surface
          bordered
          overflow="hidden"
          padding={0}
          radius={16}
          style={{ width: 176, height: 56 }}
        >
          <View style={{ width: 230, padding: 12, backgroundColor: semantic.colorPrimary }}>
            <Text style={{ color: semantic.colorPrimaryForeground }}>內容延伸到容器之外</Text>
          </View>
        </Surface>
      </View>
      <View style={{ gap: 8 }}>
        <Text>overflow visible</Text>
        <Surface
          bordered
          overflow="visible"
          padding={0}
          radius={16}
          style={{ width: 176, height: 56 }}
        >
          <View style={{ width: 230, padding: 12, backgroundColor: semantic.colorPrimary }}>
            <Text style={{ color: semantic.colorPrimaryForeground }}>內容延伸到容器之外</Text>
          </View>
        </Surface>
      </View>
    </View>
  )
}
