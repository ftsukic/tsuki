/**
 * @title 默认 Portal
 * @description 在当前 Tsuki root Host 中挂载自定义内容，并随所属组件一同移除。
 */
import { useState } from 'react'
import { Button, Portal, Surface, Text } from '@ftsukic/tsuki'

export default function BasicPortal() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible((value) => !value)}>
        {visible ? '移除 Portal 内容' : '显示 Portal 内容'}
      </Button>
      {visible ? (
        <Portal>
          <Surface className="mt-3" bordered>
            <Text>已挂载在屏幕内容上方。</Text>
          </Surface>
        </Portal>
      ) : null}
    </>
  )
}
