/**
 * @title 头像组
 * @description 统一头像组的尺寸与形状、设置重叠、限制数量，并自定义其余成员标记。
 */
import { Avatar, AvatarGroup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Group() {
  return (
    <View style={{ gap: 16 }}>
      <AvatarGroup maxCount={3} size="large" overlap={10}>
        <Avatar text="安" background="#fef3c7" color="#92400e" />
        <Avatar text="明" background="#dcfce7" color="#166534" />
        <Avatar text="思" background="#ede9fe" color="#5b21b6" />
        <Avatar text="佳" />
        <Avatar text="然" />
      </AvatarGroup>
      <AvatarGroup maxCount={1} renderExtra={(count) => <Text>+{count} 位成员</Text>}>
        <Avatar text="安" />
        <Avatar text="明" />
      </AvatarGroup>
    </View>
  )
}
