/**
 * @title Theme
 * @description Overrides indicator size, label size, spacing and spin duration.
 */
import { ConfigProvider, Loading } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{ components: { Loading: { size: 32, textSize: 15, gap: 12, duration: 600 } } }}
    >
      <Loading type="spinner">Themed loading</Loading>
    </ConfigProvider>
  )
}
