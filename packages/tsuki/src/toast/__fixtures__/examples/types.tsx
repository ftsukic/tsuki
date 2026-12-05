/**
 * @title Status and loading types
 * @description Switches between text, loading, success, and failure Toasts.
 */
import { Button, Space, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { ToastType } from '@ftsukic/tsuki'

export default function Types() {
  const [type, setType] = useState<ToastType>('text')
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Space wrap>
        {(['text', 'loading', 'success', 'fail'] as const).map((nextType) => (
          <Button
            key={nextType}
            variant="outlined"
            onPress={() => {
              setType(nextType)
              setVisible(true)
            }}
          >
            {nextType}
          </Button>
        ))}
        <Button variant="ghost" disabled={!visible} onPress={() => setVisible(false)}>
          关闭当前 Toast
        </Button>
      </Space>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        type={type}
        duration={type === 'loading' ? 0 : 1600}
        message={
          type === 'loading'
            ? 'Saving…'
            : type === 'success'
              ? 'Saved'
              : type === 'fail'
                ? 'Could not save'
                : 'Draft updated'
        }
      />
    </>
  )
}
