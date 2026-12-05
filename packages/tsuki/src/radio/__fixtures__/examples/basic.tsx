/**
 * @title Basic
 * @description Places a standalone radio control in a Cell settings row.
 */
import { useState } from 'react'
import { Cell, CellGroup, Radio } from '@ftsukic/tsuki'

export default function Basic() {
  const [selected, setSelected] = useState(false)

  return (
    <CellGroup title="Display settings">
      <Cell
        title="Use compact layout"
        value={selected ? 'On' : 'Off'}
        trailing={
          <Radio
            checked={selected}
            onChange={setSelected}
            accessibilityLabel="Use compact layout"
          />
        }
      />
    </CellGroup>
  )
}
