/**
 * @title 基础搜索
 * @description 使用默认图标和清除按钮搜索，并可选择显示取消操作。
 */
import { SearchBar } from '@ftsukic/tsuki'

export default function SearchBarBasicExample() {
  return (
    <SearchBar accessibilityLabel="搜索商品" placeholder="搜索商品" showCancel cancelText="取消" />
  )
}
