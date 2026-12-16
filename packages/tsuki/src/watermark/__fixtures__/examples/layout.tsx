/**
 * @title 布局调整
 * @description 调整水印单元尺寸、间距、角度、偏移和不透明度。
 */
import { Text, Watermark } from '@ftsukic/tsuki'

export default function Layout() {
  return (
    <Watermark
      content="内部预览"
      width={150}
      height={72}
      gapX={32}
      gapY={36}
      rotate={-18}
      offsetX={24}
      offsetY={12}
      opacity={0.12}
      classNames={{
        root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
      }}
      style={{ minHeight: 180 }}
    >
      <Text style={{ padding: 16 }}>水印布局可按具体场景调整。</Text>
    </Watermark>
  )
}
