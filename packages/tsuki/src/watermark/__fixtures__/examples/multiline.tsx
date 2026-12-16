/**
 * @title 多行与错位布局
 * @description 在半步错位排列和对齐网格之间切换。
 */
import { useState } from 'react'
import { Segmented, Text, Watermark } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Multiline() {
  const [layout, setLayout] = useState<string | number>('staggered')
  return (
    <View style={{ gap: 12 }}>
      <Segmented
        options={[
          { label: '错位排列', value: 'staggered' },
          { label: '网格排列', value: 'matrix' },
        ]}
        value={layout}
        onChange={setLayout}
      />
      <Watermark
        content={['Tsuki Design', '张明 · 0482']}
        staggered={layout === 'staggered'}
        classNames={{
          root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
        }}
        style={{ minHeight: 180, justifyContent: 'center' }}
      >
        <Text style={{ textAlign: 'center' }}>水印内容分行显示。</Text>
      </Watermark>
    </View>
  )
}
