/**
 * @title Image and fallback content
 * @description Show URL and native image sources with icon, text, and custom fallback content.
 */
import { Avatar, Icon } from '@ftsukic/tsuki'
import { Text, View } from 'react-native'

export default function Fallbacks() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar src="https://example.com/avatar.png" alt="Profile photo" text="AL" />
      <Avatar source={{ uri: 'https://example.com/member.png' }} text="MB" />
      <Avatar icon={<Icon name="InfoCircleOutlined" size={18} />} />
      <Avatar fallback={<Text>?</Text>} icon={<Icon name="InfoCircleOutlined" />} text="Guest" />
    </View>
  )
}
