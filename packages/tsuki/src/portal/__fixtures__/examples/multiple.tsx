/**
 * @title 多个 Portal
 * @description 同时更新两个 Portal 条目，并保持每个条目挂载。
 */
import { useState } from 'react'
import { Button, Portal, Surface, Text } from '@ftsukic/tsuki'

export default function MultiplePortals() {
  const [revision, setRevision] = useState(0)
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible((value) => !value)}>
        {visible ? '隐藏 Portal 条目' : '显示 Portal 条目'}
      </Button>
      {visible ? (
        <>
          <Portal>
            <Surface className="absolute left-4 right-4 top-20 gap-3 p-4" bordered>
              <Text>第一个条目，版本 {revision}</Text>
            </Surface>
          </Portal>
          <Portal>
            <Surface className="absolute left-4 right-4 top-40 gap-3 p-4" bordered>
              <Text>第二个条目，版本 {revision}</Text>
              <Button variant="outlined" onPress={() => setRevision((value) => value + 1)}>
                同时更新两个条目
              </Button>
              <Button onPress={() => setVisible(false)}>隐藏两个条目</Button>
            </Surface>
          </Portal>
        </>
      ) : null}
    </>
  )
}
