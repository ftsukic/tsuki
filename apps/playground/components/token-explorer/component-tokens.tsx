import { TokenSection } from './token-section'
import type { TokenDetail } from './token-types'

export function ComponentTokens({ tokens }: { tokens: TokenDetail[] }) {
  return (
    <TokenSection
      title="Component Tokens"
      description="Complete component-level theme configuration for Button, Input, Checkbox, Radio, Switch, Divider, Surface, Card, Cell, Dialog, ActionSheet, Loading, Popup, and Toast."
      tokens={tokens}
      testID="component-tokens"
    />
  )
}
