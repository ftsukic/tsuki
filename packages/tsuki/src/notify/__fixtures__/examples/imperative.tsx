/**
 * @title 命令式 useNotify 与服务
 * @description 通过 useNotify 和 createNotifyService 显示、更新并关闭通知。
 */
import { useEffect, useRef, useState } from 'react'
import { Button, NotifyServiceBridge, Text, createNotifyService, useNotify } from '@ftsukic/tsuki'
import type { NotifyHandle } from '@ftsukic/tsuki'
import { View } from 'react-native'

const notifyService = createNotifyService()

export default function Imperative() {
  const notify = useNotify()
  const handleRef = useRef<NotifyHandle | null>(null)
  const [status, setStatus] = useState('使用下方按钮控制通知。')

  useEffect(
    () => () => {
      handleRef.current?.close()
      notify.clear()
      notifyService.clear()
    },
    [notify],
  )

  const show = () => {
    handleRef.current?.close()
    handleRef.current = notify.show({
      type: 'primary',
      message: '正在同步工作区设置…',
      duration: 0,
    })
    setStatus('已通过 useNotify 打开持续显示的通知。')
  }

  const update = () => {
    handleRef.current?.update({
      type: 'success',
      message: '工作区设置已同步。',
      duration: 2500,
    })
    setStatus('已将当前通知更新为成功状态。')
  }

  const close = () => {
    handleRef.current?.close()
    handleRef.current = null
    setStatus('已关闭当前通知。')
  }

  const showWithService = () => {
    handleRef.current?.close()
    handleRef.current = null
    notifyService.danger({
      message: '根级服务通知：连接已断开。',
      duration: 3000,
    })
    setStatus('已通过 createNotifyService 打开通知。')
  }

  const clearAll = () => {
    handleRef.current = null
    notify.clear()
    notifyService.clear()
    setStatus('已清除所有通知控制器。')
  }

  return (
    <>
      <NotifyServiceBridge service={notifyService} />
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button size="small" onPress={show}>
            使用 useNotify 显示
          </Button>
          <Button size="small" variant="secondary" onPress={update}>
            更新当前通知
          </Button>
          <Button size="small" variant="outlined" onPress={close}>
            关闭当前通知
          </Button>
          <Button size="small" variant="ghost" onPress={showWithService}>
            服务危险通知
          </Button>
          <Button size="small" variant="ghost" onPress={clearAll}>
            全部清除
          </Button>
        </View>
        <Text className="text-tsuki-muted">{status} 向上滑动顶部通知即可将其关闭。</Text>
      </View>
    </>
  )
}
