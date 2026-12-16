/**
 * @title 基础气泡菜单
 * @description 点击触发器打开定位面板；点击外部区域或按 Android 返回键可将其关闭。
 */
import { Button, Popover } from '@ftsukic/tsuki'

export default function BasicPopover() {
  return (
    <Popover asChild content="此面板会相对于触发器定位。" placement="bottom">
      <Button variant="outlined">更多信息</Button>
    </Popover>
  )
}
