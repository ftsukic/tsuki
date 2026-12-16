/**
 * @title 形状
 * @description 比较默认、圆角胶囊和圆形图标按钮的不同尺寸与变体。
 */
import { Button, Icon, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Shapes() {
  const { semantic } = useTsukiTheme()
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Button shape="default">默认</Button>
        <Button shape="round">圆角胶囊</Button>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Button
          shape="circle"
          size="small"
          accessibilityLabel="小尺寸勾选"
          icon={<Icon name="CheckOutlined" color={semantic.colorPrimaryForeground} size={14} />}
        />
        <Button
          shape="circle"
          size="medium"
          accessibilityLabel="添加"
          icon={<Icon name="PlusOutlined" color={semantic.colorPrimaryForeground} size={18} />}
        />
        <Button
          shape="circle"
          size="large"
          variant="outlined"
          accessibilityLabel="搜索"
          icon={<Icon name="SearchOutlined" size={20} />}
        />
        <Button shape="circle" loading accessibilityLabel="加载中" />
      </View>
    </View>
  )
}
