/**
 * @title 页脚
 * @description 点击页脚操作，在已保存与未保存状态之间切换。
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
