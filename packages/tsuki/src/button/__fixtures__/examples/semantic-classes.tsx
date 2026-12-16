/**
 * @title 类名与原生样式
 * @description 组合根节点工具类、语义类名插槽与 React Native 样式。
 */

import { Button } from '@ftsukic/tsuki'

export default function ButtonSemanticClassesExample() {
  return (
    <Button
      className="bg-tsuki-primary rounded-tsuki-button"
      classNames={{ root: 'px-4', content: 'font-semibold' }}
      style={{ minWidth: 96 }}
      styles={{ content: { letterSpacing: 0.2 } }}
    >
      Save
    </Button>
  )
}
