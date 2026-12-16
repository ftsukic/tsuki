/**
 * @title 局部主题令牌与语义槽位
 * @description 自定义 Skeleton 尺寸、圆角、动画时长和命名样式槽位。
 */
import { ConfigProvider, Skeleton } from '@ftsukic/tsuki'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: {
          Skeleton: {
            avatarSize: 56,
            rowHeight: 18,
            rowGap: 10,
            titleHeight: 20,
            borderRadius: 8,
            animationDuration: 800,
          },
        },
      }}
    >
      <Skeleton
        avatar
        title
        row={3}
        titleWidth="45%"
        classNames={{
          root: 'rounded-xl border border-tsuki-border bg-tsuki-surface p-4',
        }}
        styles={{
          avatar: { borderRadius: 16 },
        }}
      />
    </ConfigProvider>
  )
}
