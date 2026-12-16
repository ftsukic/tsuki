/**
 * @title 自定义文字
 * @description 为描边按钮中的文字应用语义危险色。
 */

import { Button, Text } from '@ftsukic/tsuki'

export default function CustomText() {
  return (
    <Button variant="outlined">
      <Text className="text-tsuki-danger">需要注意</Text>
    </Button>
  )
}
