/**
 * @title 命令式控制
 * @description 将加载提示更新为成功状态，并体验自动关闭、手动关闭和根级服务。
 */
import { useEffect, useRef, useState } from 'react'
import {
  Button,
  Space,
  Text,
  ToastServiceBridge,
  createToastService,
  useToast,
} from '@ftsukic/tsuki'
import type { ToastHandle } from '@ftsukic/tsuki'
import { View } from 'react-native'

const toastService = createToastService()

export default function Imperative() {
  const toast = useToast()
  const [status, setStatus] = useState('尚未显示 Toast。')
  const handleRef = useRef<ToastHandle | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout)
      handleRef.current?.close()
      toast.clear()
      toastService.clear()
    },
    [toast],
  )

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const startLoading = () => {
    clearTimers()
    handleRef.current?.close()
    const handle = toast.loading({ message: '正在保存数据…', duration: 0 })
    handleRef.current = handle
    setStatus('加载提示已打开，将在约 1.2 秒后更新为成功。')

    const timer = setTimeout(() => {
      timersRef.current = timersRef.current.filter((pending) => pending !== timer)
      if (handleRef.current !== handle) return
      handle.update({ type: 'success', message: '保存成功', duration: 0 })
      setStatus('已更新为成功提示；将定时调用 handle.close() 自动关闭。')

      const closeTimer = setTimeout(() => {
        timersRef.current = timersRef.current.filter((pending) => pending !== closeTimer)
        if (handleRef.current !== handle) return
        handle.close()
        handleRef.current = null
        setStatus('已通过定时 handle.close() 自动关闭成功提示。')
      }, 1800)
      timersRef.current.push(closeTimer)
    }, 1200)
    timersRef.current.push(timer)
  }

  const closeCurrent = () => {
    clearTimers()
    handleRef.current?.close()
    handleRef.current = null
    setStatus('已通过 handle.close() 手动关闭当前 Toast。')
  }

  const clearCurrent = () => {
    clearTimers()
    handleRef.current = null
    toast.clear()
    setStatus('已通过 toast.clear() 清除 useToast 控制器的提示。')
  }

  const showWithService = () => {
    clearTimers()
    handleRef.current?.close()
    handleRef.current = null
    toast.clear()
    toastService.clear()
    toastService.show({ type: 'success', message: '根级服务已显示提示', duration: 2200 })
    setStatus('已通过 toastService.show() 显示提示。')
  }

  return (
    <>
      <ToastServiceBridge service={toastService} />
      <View style={{ gap: 12 }}>
        <Space wrap>
          <Button onPress={startLoading}>加载后更新成功</Button>
          <Button variant="outlined" onPress={closeCurrent}>
            手动关闭当前提示
          </Button>
          <Button variant="outlined" onPress={clearCurrent}>
            清除 useToast 提示
          </Button>
          <Button variant="ghost" onPress={showWithService}>
            使用 toastService.show()
          </Button>
        </Space>
        <Text>当前状态：{status}</Text>
      </View>
    </>
  )
}
