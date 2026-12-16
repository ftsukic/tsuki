import { Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title 可滚动标签页
 * @description 横向滚动标签栏，并将选中项居中显示。
 */
export default function ScrollableTabsExample() {
  return (
    <Tabs
      scrollable
      defaultValue="tab-4"
      items={Array.from({ length: 8 }, (_, index) => ({
        value: `tab-${index + 1}`,
        label: `标签 ${index + 1}`,
        children: <Text>第 {index + 1} 个标签页的内容</Text>,
      }))}
    />
  )
}
