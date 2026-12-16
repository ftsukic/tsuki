import { TabPane, Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title 禁用的标签页
 * @description 禁用的标签页仍会显示，但无法选中。
 */
export default function DisabledTabsExample() {
  return (
    <Tabs defaultValue="available">
      <TabPane value="available" label="可用">
        <Text>此标签页可以选中。</Text>
      </TabPane>
      <TabPane value="locked" label="已锁定" disabled>
        <Text>此标签页不可用。</Text>
      </TabPane>
    </Tabs>
  )
}
