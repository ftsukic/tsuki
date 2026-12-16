/**
 * @title 对齐方式
 * @description 在左右内容宽度不同时，对比标题居中和左对齐效果。
 */
import { Button, Navbar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Alignments() {
  return (
    <View style={{ gap: 8 }}>
      <Navbar
        title="居中对齐"
        showBack
        rightContent={<Button variant="link">较长操作</Button>}
        align="center"
      />
      <Navbar
        title="左对齐"
        showBack
        rightContent={<Button variant="link">较长操作</Button>}
        align="left"
      />
    </View>
  )
}
