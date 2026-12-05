/**
 * @title Icon
 * @description Places a decorative leading icon beside the label.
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
