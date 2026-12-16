/**
 * @title 提示位置
 * @description 选择顶部、中间或底部显示提示。
 */
import { Button, Space, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { ToastPosition } from '@ftsukic/tsuki'

export default function Positions() {
  const [position, setPosition] = useState<ToastPosition>('middle')
  const labels: Record<ToastPosition, string> = { top: '顶部', middle: '中间', bottom: '底部' }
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
            {labels[nextPosition]}
          </Button>
        ))}
      </Space>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        position={position}
        message={`提示位置：${labels[position]}`}
        duration={1600}
      />
    </>
  )
}
