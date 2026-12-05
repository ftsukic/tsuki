/**
 * @title Basic search
 * @description Search text with the default icon, clear button, and optional cancel action.
 */
import { SearchBar } from '@ftsukic/tsuki'

export default function SearchBarBasicExample() {
  return (
    <SearchBar
      accessibilityLabel="Search products"
      placeholder="Search products"
      showCancel
      cancelText="Cancel"
    />
  )
}
