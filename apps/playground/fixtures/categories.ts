import { componentCatalog } from './catalog'

// Catalog order is set by the manifest. Preserve it even when searching.
export const componentCategories = [...new Set(componentCatalog.map((item) => item.category))].map(
  (title) => ({ title, data: componentCatalog.filter((item) => item.category === title) }),
)
