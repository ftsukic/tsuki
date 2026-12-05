/**
 * @title Override
 * @description Overrides an inherited primary color with the semantic danger color.
 */

import { Text, TextClassContext } from '@ftsukic/tsuki'

export default function Override() {
  return (
    <TextClassContext.Provider value="text-tsuki-primary">
      <Text className="text-tsuki-danger">覆盖后的危险色</Text>
    </TextClassContext.Provider>
  )
}
