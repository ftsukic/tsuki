/**
 * @title Custom Text
 * @description Applies a semantic danger color to text inside an outlined button.
 */

import { Button, Text } from '@ftsukic/tsuki'

export default function CustomText() {
  return (
    <Button variant="outlined">
      <Text className="text-tsuki-danger">需要注意</Text>
    </Button>
  )
}
