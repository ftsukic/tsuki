/**
 * @title 主题
 * @description 覆盖指示器尺寸、标签字号、间距和旋转时长。
 */
import { ConfigProvider, Loading } from '@ftsukic/tsuki'

export default function Theme() {
  return (
    <ConfigProvider
      theme={{ components: { Loading: { size: 32, textSize: 15, gap: 12, duration: 600 } } }}
    >
      <Loading type="spinner">主题加载指示器</Loading>
    </ConfigProvider>
  )
}
