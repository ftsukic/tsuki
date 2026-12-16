/**
 * @title 滚动内容与固定水印
 * @description 在固定高度的 Watermark 视口中滚动列表，水印保持在原位。
 */
import { Surface, Text, Watermark } from '@ftsukic/tsuki'
import { ScrollView } from 'react-native'

const records = Array.from({ length: 14 }, (_, index) => index + 1)

export default function Scrollable() {
  return (
    <Watermark
      content={['Tsuki Design', '仅限内部查看']}
      classNames={{
        root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
      }}
      style={{ height: 220 }}
    >
      <ScrollView
        nestedScrollEnabled
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 10, padding: 16 }}
      >
        <Text className="text-tsuki-foreground">滚动下方列表，水印固定在视口不动。</Text>
        {records.map((record) => (
          <Surface
            key={record}
            gap={4}
            className="rounded-lg border border-tsuki-border bg-tsuki-surface-elevated p-3"
          >
            <Text className="font-semibold text-tsuki-foreground">
              记录 {record.toString().padStart(2, '0')}
            </Text>
            <Text className="text-tsuki-muted">
              这是一条示例消息，用于观察内容滚动时水印的位置。
            </Text>
          </Surface>
        ))}
      </ScrollView>
    </Watermark>
  )
}
