import { Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title Scrollable tabs
 * @description Scroll the tab bar horizontally and center the selected tab.
 */
export default function ScrollableTabsExample() {
  return (
    <Tabs
      scrollable
      defaultValue="tab-4"
      items={Array.from({ length: 8 }, (_, index) => ({
        value: `tab-${index + 1}`,
        label: `Tab ${index + 1}`,
        children: <Text>Content for tab {index + 1}</Text>,
      }))}
    />
  )
}
