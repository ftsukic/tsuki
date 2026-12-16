import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function ComponentTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="组件令牌"
      description="Button、Input、Checkbox、Radio、Switch、Divider、Surface、Card、Cell、Dialog、ActionSheet、Loading、Popup 和 Toast 的完整组件主题配置。"
      tokens={tokens}
      testID="component-tokens"
    />
  )
}
