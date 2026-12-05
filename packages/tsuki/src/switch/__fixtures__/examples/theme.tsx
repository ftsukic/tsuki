/**
 * @title Theme
 * @description Overrides the switch dimensions and inactive track color.
 */
import { ConfigProvider, Switch } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#7c3aed' },
        components: { Switch: { width: 56, height: 30, inactiveColor: '#c4b5fd' } },
      }}
    >
      <Switch defaultValue={false} />
    </ConfigProvider>
  )
}
