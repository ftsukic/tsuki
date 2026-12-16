/**
 * @title 尺寸与块级布局
 * @description 对比小、中、大尺寸的块级控件。
 */
import { Segmented } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function SizesAndBlock() {
  return (
    <View style={{ gap: 12 }}>
      <Segmented
        size="small"
        options={[
          { label: '日', value: 'Day' },
          { label: '周', value: 'Week' },
          { label: '月', value: 'Month' },
        ]}
      />
      <Segmented
        block
        size="medium"
        options={[
          { label: '日', value: 'Day' },
          { label: '周', value: 'Week' },
          { label: '月', value: 'Month' },
        ]}
      />
      <Segmented
        block
        size="large"
        options={[
          { label: '日', value: 'Day' },
          { label: '周', value: 'Week' },
          { label: '月', value: 'Month' },
        ]}
      />
    </View>
  )
}
