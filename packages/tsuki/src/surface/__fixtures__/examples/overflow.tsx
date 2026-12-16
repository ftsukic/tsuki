/**
 * @title 溢出处理
 * @description 上下对比隐藏和显示溢出时，宽幅内容是否被圆角边界裁剪。
 */
import { Surface, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Overflow() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>隐藏溢出内容</Text>
        <Surface
          bordered
          overflow="hidden"
          padding={0}
          radius={16}
          style={{ width: 176, height: 64 }}
        >
          <View
            style={{
              width: 240,
              height: 44,
              justifyContent: 'center',
              paddingHorizontal: 12,
              backgroundColor: semantic.colorPrimary,
            }}
          >
            <Text style={{ color: semantic.colorPrimaryForeground }}>内容延伸到容器之外</Text>
          </View>
        </Surface>
        <Text style={{ color: semantic.colorMuted, fontSize: 12 }}>超出部分会沿圆角边界裁剪。</Text>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={{ color: semantic.colorForeground, fontWeight: '600' }}>显示溢出内容</Text>
        <Surface
          bordered
          overflow="visible"
          padding={0}
          radius={16}
          style={{ width: 176, height: 64 }}
        >
          <View
            style={{
              width: 240,
              height: 44,
              justifyContent: 'center',
              paddingHorizontal: 12,
              backgroundColor: semantic.colorPrimary,
            }}
          >
            <Text style={{ color: semantic.colorPrimaryForeground }}>内容延伸到容器之外</Text>
          </View>
        </Surface>
        <Text style={{ color: semantic.colorMuted, fontSize: 12 }}>
          宽幅内容会透出表面右侧边界。
        </Text>
      </View>
    </View>
  )
}
