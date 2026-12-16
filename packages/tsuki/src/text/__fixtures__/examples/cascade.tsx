/**
 * @title 样式继承
 * @description 通过上下文为后代 Text 提供语义主色类名。
 */

import { Text, TextClassContext } from '@ftsukic/tsuki'

export default function Cascade() {
  return (
    <TextClassContext.Provider value="text-tsuki-primary">
      <Text>继承主题主色</Text>
    </TextClassContext.Provider>
  )
}
