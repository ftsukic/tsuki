/**
 * @title Colors
 * @description Customizes the indicator and label colors.
 */
import { Loading, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Colors() {
  const { semantic } = useTsukiTheme()

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
      <Loading color={semantic.colorPrimary} textColor={semantic.colorPrimary}>
        正在准备
      </Loading>
      <Loading type="spinner" color={semantic.colorSuccess} textColor={semantic.colorSuccess}>
        正在上传
      </Loading>
    </View>
  )
}
