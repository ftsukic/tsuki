/**
 * @title 手风琴模式
 * @description 最多展开一个面板，再次点击当前面板即可将其收起。
 */
import { Collapse, Text } from '@ftsukic/tsuki'

export default function Accordion() {
  return (
    <Collapse accordion defaultValue="shipping">
      <Collapse.Item name="shipping" title="配送政策" value="约 2 分钟阅读">
        <Text>确认付款后，订单会在两个工作日内发货。</Text>
      </Collapse.Item>
      <Collapse.Item name="returns" title="退货与退款" value="约 5 分钟阅读">
        <Text>未使用的商品可在送达后 30 天内退货。</Text>
      </Collapse.Item>
      <Collapse.Item name="support" title="客户支持" value="全天候">
        <Text>如有紧急配送问题，请通过帮助中心联系支持团队。</Text>
      </Collapse.Item>
    </Collapse>
  )
}
