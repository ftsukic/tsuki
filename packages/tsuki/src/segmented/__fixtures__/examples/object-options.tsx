/**
 * @title Object options
 * @description Adds icons and disables an unavailable option.
 */
import { Segmented } from '@ftsukic/tsuki'
import { Text } from 'react-native'

export default function ObjectOptions() {
  return (
    <Segmented
      defaultValue="all"
      options={[
        { label: 'All', value: 'all', icon: <Text>◉</Text> },
        { label: 'Unread', value: 'unread', icon: <Text>●</Text> },
        { label: 'Archived', value: 'archived', disabled: true },
      ]}
    />
  )
}
