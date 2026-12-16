import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function SpacingTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="间距"
      description="数值来自组件内边距和间隔令牌；当前 主题 API 未定义全局间距比例。"
      tokens={tokens}
      testID="spacing-tokens"
    />
  )
}
