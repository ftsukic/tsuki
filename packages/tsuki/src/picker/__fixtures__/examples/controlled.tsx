/**
 * @title Semantic slots
 * @description Overrides Picker wheel colors with class names and native styles.
 */
import { Picker } from '@ftsukic/tsuki'

export default function Controlled() {
  return (
    <Picker
      columns={[
        [
          { label: 'Available', value: 'available' },
          { label: 'Unavailable', value: 'unavailable', disabled: true },
          { label: 'Reserved', value: 'reserved' },
        ],
      ]}
      defaultValue={['available']}
      classNames={{ selectedOption: 'bg-blue-100 dark:bg-blue-900' }}
      styles={{ indicator: { borderColor: '#165DFF' } }}
    />
  )
}
