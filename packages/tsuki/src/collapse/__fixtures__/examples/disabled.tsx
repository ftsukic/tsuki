/**
 * @title 禁用项、图标与辅助值
 * @description 同时展示可交互项和忽略按压的禁用面板。
 */
import { Collapse, Icon, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Disabled() {
  return (
    <Collapse defaultValue="available">
      <Collapse.Item
        name="available"
        title="可展开面板"
        value="展开"
        icon={<Icon name="CheckOutlined" size={16} />}
      >
        <View style={{ gap: 6 }}>
          <Text>此面板可以正常展开和收起。</Text>
          <Text>内容可以显示多行，不会被截断。</Text>
        </View>
      </Collapse.Item>
      <Collapse.Item
        disabled
        name="disabled"
        title="已禁用面板"
        value="不可用"
        icon={<Icon name="CloseOutlined" size={16} />}
      >
        <Text>此内容无法展开。</Text>
      </Collapse.Item>
    </Collapse>
  )
}
