/**
 * @title Avatar groups
 * @description Inherit group size and shape, overlap members, limit the count, and customize the extra marker.
 */
import { Avatar, AvatarGroup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Group() {
  return (
    <View style={{ gap: 16 }}>
      <AvatarGroup maxCount={3} size="large" overlap={10}>
        <Avatar text="AL" background="#fef3c7" color="#92400e" />
        <Avatar text="MB" background="#dcfce7" color="#166534" />
        <Avatar text="SK" background="#ede9fe" color="#5b21b6" />
        <Avatar text="JL" />
        <Avatar text="RP" />
      </AvatarGroup>
      <AvatarGroup maxCount={1} renderExtra={(count) => <Text>+{count} teammates</Text>}>
        <Avatar text="AL" />
        <Avatar text="MB" />
      </AvatarGroup>
    </View>
  )
}
