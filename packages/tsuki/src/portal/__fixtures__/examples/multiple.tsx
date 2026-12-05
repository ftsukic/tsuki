/**
 * @title Multiple Portals
 * @description Updates two concurrent Portal entries while keeping each entry mounted.
 */
import { useState } from 'react'
import { Button, Portal, Surface, Text } from '@ftsukic/tsuki'

export default function MultiplePortals() {
  const [revision, setRevision] = useState(0)
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible((value) => !value)}>
        {visible ? 'Hide portal entries' : 'Show portal entries'}
      </Button>
      {visible ? (
        <>
          <Portal>
            <Surface className="absolute left-4 right-4 top-20 gap-3 p-4" bordered>
              <Text>First entry, revision {revision}</Text>
            </Surface>
          </Portal>
          <Portal>
            <Surface className="absolute left-4 right-4 top-40 gap-3 p-4" bordered>
              <Text>Second entry, revision {revision}</Text>
              <Button variant="outlined" onPress={() => setRevision((value) => value + 1)}>
                Update both entries
              </Button>
              <Button onPress={() => setVisible(false)}>Hide both entries</Button>
            </Surface>
          </Portal>
        </>
      ) : null}
    </>
  )
}
