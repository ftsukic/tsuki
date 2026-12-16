/**
 * @title 基础用法
 * @description 点击按钮后更新显示的次数。
 */
import { useState } from 'react'
import { Button } from '@ftsukic/tsuki'

export default function Basic() {
  const [count, setCount] = useState(0)
  return <Button onPress={() => setCount((value) => value + 1)}>{`已按下 ${count} 次`}</Button>
}
