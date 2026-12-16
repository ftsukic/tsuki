/**
 * @title 头像、标题与胶囊形占位
 * @description 对比圆形和方形头像占位，以及全圆角的段落行。
 */
import { Skeleton } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Avatar() {
  return (
    <View style={{ gap: 20 }}>
      <Skeleton avatar title row={2} />
      <Skeleton
        avatar
        avatarShape="square"
        avatarSize={56}
        title
        titleWidth="50%"
        row={3}
        rowWidth={['90%', '75%', '55%']}
        round
      />
    </View>
  )
}
