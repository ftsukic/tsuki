/**
 * @title 基础通知栏
 * @description 以静态单行消息展示默认警告通知。
 */
import { NoticeBar } from '@ftsukic/tsuki'

export default function Basic() {
  return <NoticeBar scrollable={false} text="今晚 22:00 开始维护。" />
}
