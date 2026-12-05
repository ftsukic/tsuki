/**
 * @title Theme and NativeWind
 * @description Overrides semantic theme colors and a content slot for the Tooltip bubble.
 */
import { Button, ConfigProvider, Tooltip } from '@ftsukic/tsuki'

export default function TooltipTheme() {
  return (
    <ConfigProvider
      theme={{ semantic: { colorForeground: '#1d4ed8', colorBackground: '#eff6ff' } }}
    >
      <Tooltip
        classNames={{ content: 'border border-blue-300', text: 'font-semibold' }}
        content="Theme tokens and NativeWind classes apply to the bubble."
        trigger="press"
        asChild
      >
        <Button variant="outlined">Open themed hint</Button>
      </Tooltip>
    </ConfigProvider>
  )
}
