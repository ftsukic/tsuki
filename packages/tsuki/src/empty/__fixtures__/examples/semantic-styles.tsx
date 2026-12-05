/**
 * @title Semantic styles
 * @description Adjust named slots with classNames and styles.
 */
import { Empty } from '@ftsukic/tsuki'

export default function SemanticStyles() {
  return (
    <Empty
      image="search"
      title="No matching results"
      description="Clear a filter or try another phrase."
      classNames={{ root: 'rounded-xl bg-tsuki-surface px-4', title: 'text-tsuki-primary' }}
      styles={{ root: { paddingVertical: 24 }, description: { maxWidth: 280 } }}
    />
  )
}
