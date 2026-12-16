import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function TypographyTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="字体排版"
      description="Cell 提供字号和行高。字体族与字号比例可通过全局主题的 typography 配置，字重和字间距由组件分别控制。"
      tokens={tokens}
      testID="typography-tokens"
    />
  )
}
