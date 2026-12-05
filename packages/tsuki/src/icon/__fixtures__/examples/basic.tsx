/**
 * @title Basic
 * @description Renders an icon by its built-in name.
 */

import { Icon } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
      <Icon name="CheckOutlined" accessibilityLabel="已完成" />
    </View>
  )
}
