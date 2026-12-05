/**
 * @title Padding
 * @description Increases the container's internal spacing so the text sits farther from its edge.
 */
import { Surface, Text } from '@ftsukic/tsuki'

export default function Padding() {
  return (
    <Surface padding={24}>
      <Text>内边距为 24 dp</Text>
    </Surface>
  )
}
