import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function RadiusTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="圆角"
      description="展示当前 主题 API 定义的组件圆角。"
      tokens={tokens}
      testID="radius-tokens"
    />
  )
}
