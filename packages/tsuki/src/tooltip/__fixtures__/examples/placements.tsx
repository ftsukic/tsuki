/**
 * @title Placements and rich content
 * @description Tap each trigger to inspect alignment and placement near the fixture edges.
 */
import { Button, Tooltip } from '@ftsukic/tsuki'
import { View } from 'react-native'

const rows = [
  [
    { label: 'Top left', placement: 'top-start' },
    { label: 'Top right', placement: 'top-end' },
  ],
  [
    { label: 'Bottom left', placement: 'bottom-start' },
    { label: 'Bottom right', placement: 'bottom-end' },
  ],
] as const

export default function TooltipPlacements() {
  return (
    <View style={{ height: 300, justifyContent: 'space-between', padding: 8 }}>
      {rows.map((row) => (
        <View
          key={row[0].placement}
          style={{ flexDirection: 'row', justifyContent: 'space-between' }}
        >
          {row.map(({ label, placement }) => (
            <Tooltip
              content={`${label}: the floating bubble flips or shifts to stay within the screen.`}
              key={placement}
              placement={placement}
              asChild
              trigger="press"
            >
              <Button variant="outlined">{label}</Button>
            </Tooltip>
          ))}
        </View>
      ))}
    </View>
  )
}
