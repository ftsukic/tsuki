/**
 * @title Theme and NativeWind
 * @description Applies semantic tokens and NativeWind classes to the Popover surface and text slots.
 */
import { Button, ConfigProvider, Popover } from '@ftsukic/tsuki'

export default function PopoverTheme() {
  return (
    <ConfigProvider
      theme={{
        semantic: {
          colorPrimary: '#7c3aed',
          colorSurfaceElevated: '#f5f3ff',
          colorBorder: '#a78bfa',
          colorForeground: '#312e81',
        },
      }}
    >
      <Popover
        asChild
        classNames={{ content: 'border-violet-400', text: 'font-medium' }}
        content="The current ConfigProvider theme is used by the floating surface."
      >
        <Button variant="outlined">Open themed menu</Button>
      </Popover>
    </ConfigProvider>
  )
}
