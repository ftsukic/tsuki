/**
 * @title 语义样式插槽
 * @description 使用类名和原生样式覆盖 Picker 滚轮的颜色。
 */
import { Picker } from '@ftsukic/tsuki'

export default function Controlled() {
  return (
    <Picker
      title="选择状态"
      columns={[
        [
          { label: '可选', value: 'available' },
          { label: '暂不可选', value: 'unavailable', disabled: true },
          { label: '已预留', value: 'reserved' },
        ],
      ]}
      defaultValue={['available']}
      classNames={{
        root: 'overflow-hidden rounded-xl border border-tsuki-border',
        selectedOption: 'mx-4 rounded-md bg-blue-50 dark:bg-blue-950/60',
        selectedOptionLabel: 'font-medium text-tsuki-primary',
      }}
      styles={{ indicator: { borderColor: '#165DFF' } }}
    />
  )
}
