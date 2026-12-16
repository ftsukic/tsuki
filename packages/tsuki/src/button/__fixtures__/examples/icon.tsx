/**
 * @title 图标
 * @description 在按钮文案前放置装饰性图标。
 */
import { Button, Icon, useTsukiTheme } from '@ftsukic/tsuki'

export default function IconExample() {
  const { semantic } = useTsukiTheme()
  return (
    <Button icon={<Icon name="CheckOutlined" color={semantic.colorPrimaryForeground} size={16} />}>
      完成
    </Button>
  )
}
