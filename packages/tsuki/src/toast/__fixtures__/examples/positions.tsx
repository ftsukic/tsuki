/**
 * @title Positions
 * @description Places the Toast at the top, middle, or bottom of the Root.
 */
import { Button, Space, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { ToastPosition } from '@ftsukic/tsuki'

export default function Positions() {
  const [position, setPosition] = useState<ToastPosition>('middle')
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Space wrap>
        {(['top', 'middle', 'bottom'] as const).map((nextPosition) => (
          <Button
            key={nextPosition}
            variant="outlined"
            onPress={() => {
              setPosition(nextPosition)
              setVisible(true)
            }}
          >
            {nextPosition}
          </Button>
        ))}
      </Space>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        position={position}
        message={`Position: ${position}`}
        duration={1600}
      />
    </>
  )
}
