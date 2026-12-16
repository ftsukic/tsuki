/**
 * @title 语义化样式
 * @description 按插槽调整外观，颜色随当前主题变化。
 */
import { Empty } from '@ftsukic/tsuki'

export default function SemanticStyles() {
  return (
    <Empty
      image="search"
      title="没有匹配的结果"
      description="清除筛选条件，或试试其他关键词。"
      classNames={{
        root: 'rounded-xl bg-tsuki-surface px-4',
        title: 'text-tsuki-primary',
        description: 'max-w-72',
      }}
      styles={{ root: { paddingVertical: 24 }, image: { width: 120, height: 120 } }}
    />
  )
}
