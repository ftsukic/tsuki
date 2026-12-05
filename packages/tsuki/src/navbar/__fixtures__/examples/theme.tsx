/**
 * @title Theme
 * @description Customize Navbar dimensions and inherit semantic colors from its theme scope.
 */
import { ConfigProvider, Navbar } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{
        semantic: { colorPrimary: '#7c3aed' },
        components: { Navbar: { height: 52, horizontalPadding: 20, titleFontSize: 18 } },
      }}
    >
      <Navbar title="Themed page" showBack backText="Back" onBack={() => undefined} />
    </ConfigProvider>
  )
}
