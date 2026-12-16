import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function ColorTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="颜色"
      description="展示当前主题方案下的语义颜色，以及浅色和深色默认值。"
      tokens={tokens}
      testID="color-tokens"
    />
  )
}
