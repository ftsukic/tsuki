/**
 * @title Cascade
 * @description Provides a semantic primary class to descendant Text through context.
 */

import { Text, TextClassContext } from '@ftsukic/tsuki'

export default function Cascade() {
  return (
    <TextClassContext.Provider value="text-tsuki-primary">
      <Text>继承主题主色</Text>
    </TextClassContext.Provider>
  )
}
