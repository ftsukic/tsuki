/**
 * @title 命名 Host
 * @description 在局部 View 目标中挂载 Portal，该目标仅占据父容器的范围。
 */
import { StyleSheet, View } from 'react-native'
import { Portal, PortalHost, Surface, Text } from '@ftsukic/tsuki'

export default function NamedPortalHost() {
  return (
    <View style={{ minHeight: 132, overflow: 'hidden' }}>
      <PortalHost name="preview-panel" style={StyleSheet.absoluteFill} />
      <Portal host="preview-panel">
        <Surface className="m-3" bordered>
          <Text>已挂载在局部预览 Host 中。</Text>
        </Surface>
      </Portal>
    </View>
  )
}
