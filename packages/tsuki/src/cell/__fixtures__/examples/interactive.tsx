/**
 * @title 交互状态
 * @description 按下后更新显示的数值。
 */
import { Cell } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Interactive() {
  const [count, setCount] = useState(0)

  return <Cell title="点击计数" value={count} onPress={() => setCount((value) => value + 1)} />
}
