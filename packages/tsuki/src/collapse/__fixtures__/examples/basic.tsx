/**
 * @title 多项独立展开
 * @description 允许多个面板独立展开，并显示前置图标和辅助值。
 */
import { Collapse, Icon, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  return (
    <Collapse defaultValue="account">
      <Collapse.Item
        name="account"
        title="账户设置"
        value="3 个项目"
        icon={<Icon name="InfoCircleOutlined" size={16} />}
      >
        <View style={{ gap: 6 }}>
          <Text>管理个人资料、安全设置和通知偏好。</Text>
          <Text>更改会同步到所有已登录的设备。</Text>
        </View>
      </Collapse.Item>
      <Collapse.Item name="billing" title="账单" value="自动续费">
        <Text>订阅会在每月 1 日自动续费。</Text>
      </Collapse.Item>
      <Collapse.Item name="shipping" title="收货地址" showArrow={false}>
        <Text>添加或编辑后续订单的收货地址。</Text>
      </Collapse.Item>
    </Collapse>
  )
}
