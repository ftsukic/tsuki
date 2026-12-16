/**
 * @title 主题
 * @description 为局部分组覆盖 Cell Token。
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
