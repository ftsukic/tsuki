/**
 * @title 图片与占位内容
 * @description 展示网络地址和原生图片来源，以及图标、文字和自定义占位内容。
 */
import { Avatar, Icon } from '@ftsukic/tsuki'
import { Text, View } from 'react-native'

export default function Fallbacks() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar src="https://example.com/avatar.png" alt="个人头像照片" text="安" />
      <Avatar source={{ uri: 'https://example.com/member.png' }} text="明" />
      <Avatar icon={<Icon name="InfoCircleOutlined" size={18} />} />
      <Avatar fallback={<Text>?</Text>} icon={<Icon name="InfoCircleOutlined" />} text="访客" />
    </View>
  )
}
