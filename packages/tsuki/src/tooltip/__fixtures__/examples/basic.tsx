/**
 * @title 长按提示
 * @description 长按时显示 Tooltip 提示，不创建外部命中区域。
 */
import { Button, Tooltip } from '@ftsukic/tsuki'

export default function BasicTooltip() {
  return (
    <Tooltip
      asChild
      autoCloseDuration={2400}
      content="长按即可查看简短提示，提示会自动关闭。"
      testID="tooltip-basic-trigger"
    >
      <Button variant="outlined">长按获取帮助</Button>
    </Tooltip>
  )
}
