/**
 * @title Password
 * @description Uses Input's built-in visibility toggle while preserving the password value.
 */
import { Input } from '@ftsukic/tsuki'

export default function Password() {
  return (
    <Input
      accessibilityLabel="Password"
      autoCapitalize="none"
      placeholder="Enter a password"
      visibilityToggle
    />
  )
}
