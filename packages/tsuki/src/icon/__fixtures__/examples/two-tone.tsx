/**
 * @title Two Tone
 * @description Supplies both colors of a two-tone icon.
 */

import { Icon, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function TwoTone() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
      <Icon
        name="CheckCircleTwoTone"
        size={40}
        twoToneColor={[semantic.colorSuccess, semantic.colorSurfaceElevated]}
      />
    </View>
  )
}
