/**
 * @title 自定义图标
 * @description 显示并旋转符合 Ant Design 格式的 SVG 定义。
 */

import { Icon } from '@ftsukic/tsuki'
import type { IconDefinition } from '@ftsukic/tsuki'
import { View } from 'react-native'

const definition: IconDefinition = {
  name: 'diamond',
  theme: 'outlined',
  icon: {
    tag: 'svg',
    attrs: { viewBox: '0 0 24 24', fill: 'none' },
    children: [
      {
        tag: 'rect',
        attrs: {
          x: '5',
          y: '5',
          width: '14',
          height: '14',
          stroke: 'currentColor',
          'stroke-width': '2',
        },
      },
    ],
  },
}

export default function Custom() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
      <Icon name={definition} rotation={45} />
    </View>
  )
}
