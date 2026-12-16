/**
 * @title 样式覆盖
 * @description 用语义危险色覆盖继承的主色。
 */

import { Text, TextClassContext } from '@ftsukic/tsuki'

export default function Override() {
  return (
    <TextClassContext.Provider value="text-tsuki-primary">
      <Text className="text-tsuki-danger">覆盖后的危险色</Text>
    </TextClassContext.Provider>
  )
}
