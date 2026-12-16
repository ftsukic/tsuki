/**
 * @title 图片水印
 * @description 使用内嵌 PNG data URI，示例无需联网即可运行。
 */
import { Text, Watermark } from '@ftsukic/tsuki'

const mark = {
  uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABo0lEQVR42u2ay43EIAyGUwInzlNCSqEBJEpJBymBEqYESqCElJAS2BkNK0VZA+aR3bWVg6WRhsf/gTEGMkkdJso23QAfE1IH9fq9SB2c1MFLHcLJfPxviWXFfwB4C3kCYrH2jG38OsC7061D+Nm2VpDaCo/oBuEic7GPSwCM1GFHjua3rx/NIWdtj30NBVgRI2eQC1PEsqWZXEcB2ILwuWMRzgUQ2wuwZqZZDYznKuOeayuASTToR8VwwLV8ok9TC/BIjMhV4ksQeyo6pRpyfyC+BOGwACoxAi3iLWYhJiAgD1AYgA1TsTJ62caFDe0xWQCFnbqG0NsC4UqDea4AJWbzAPGtEHMiAQQBxIDRt4hUwQ6YBQEBqJr42yi+BcLk3OhYcMmRDhRfCwF5xgIBuNKKHyi+FmJLufaxkG/w/5J4k0lJaiAcsKn+AEhOU4f4Ul6FhYDcuwugRvwIiBuAhAuRX8Tkwyj5jYx8KkE+mSOfTrM40JA/UrI41JO/VmFxsUX+apHF5S6L63UWDxwsnphYPPKxeGZl89DN5lOD+2uVXvsCgZ8UGZyy7OoAAAAASUVORK5CYII=',
}

export default function ImageExample() {
  return (
    <Watermark
      content="备用文字"
      image={mark}
      width={72}
      height={48}
      opacity={0.28}
      classNames={{
        root: 'overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface',
      }}
      style={{ minHeight: 160 }}
    >
      <Text style={{ padding: 16 }}>存在图片水印时优先显示图片。</Text>
    </Watermark>
  )
}
