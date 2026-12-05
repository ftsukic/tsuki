/**
 * @title Theme
 * @description Overrides Cell tokens for a local group.
 */

import { Cell, ConfigProvider } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider theme={{ components: { Cell: { minHeight: 60, paddingHorizontal: 24 } } }}>
      <Cell.Group inset title="账户设置" extra="局部主题">
        <Cell title="最小行高" value="60 dp" />
        <Cell title="水平内边距" value="24 dp" />
      </Cell.Group>
    </ConfigProvider>
  )
}
