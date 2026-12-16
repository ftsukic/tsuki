/**
 * @title 语义样式与主题令牌
 * @description 应用局部 Watermark 主题令牌，并自定义命名样式槽位。
 */
import { ConfigProvider, Text, Watermark } from '@ftsukic/tsuki'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: { Watermark: { color: '#165DFF', fontSize: 14, opacity: 0.12, rotate: -12 } },
      }}
    >
      <Watermark
        content="本地品牌"
        classNames={{
          root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
          text: 'font-semibold',
        }}
        styles={{ root: { minHeight: 160, justifyContent: 'center' }, mark: { opacity: 0.2 } }}
      >
        <Text style={{ padding: 16 }}>此区域使用自定义主题令牌和语义样式槽位。</Text>
      </Watermark>
    </ConfigProvider>
  )
}
