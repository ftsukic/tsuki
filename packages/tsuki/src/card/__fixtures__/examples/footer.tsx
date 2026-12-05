/**
 * @title Footer
 * @description Toggle the footer action between saved and unsaved states.
 */
import { Button, Card, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Footer() {
  const [saved, setSaved] = useState(false)

  return (
    <Card>
      <Card.Body>
        <Text>{saved ? 'Changes saved' : 'Unsaved changes'}</Text>
      </Card.Body>
      <Card.Footer>
        <Button variant={saved ? 'outlined' : 'solid'} onPress={() => setSaved((value) => !value)}>
          {saved ? '撤销保存' : '保存'}
        </Button>
      </Card.Footer>
    </Card>
  )
}
