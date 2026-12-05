import { TabPane, Tabs, Text } from '@ftsukic/tsuki'

/**
 * @title Disabled tabs
 * @description Disabled tabs remain visible and cannot be selected.
 */
export default function DisabledTabsExample() {
  return (
    <Tabs defaultValue="available">
      <TabPane value="available" label="Available">
        <Text>This tab can be selected.</Text>
      </TabPane>
      <TabPane value="locked" label="Locked" disabled>
        <Text>This tab is unavailable.</Text>
      </TabPane>
    </Tabs>
  )
}
