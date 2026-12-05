/**
 * @title 命令式控制
 * @description 通过 useActionSheet 与根级服务打开菜单，并显示解析后的结果。
 */
import { useState } from 'react'
import {
  ActionSheetServiceBridge,
  Button,
  Space,
  Text,
  createActionSheetService,
  useActionSheet,
} from '@ftsukic/tsuki'
import type { ActionSheetResult } from '@ftsukic/tsuki'
import { View } from 'react-native'

const actionSheetService = createActionSheetService()

function formatResult(result: ActionSheetResult) {
  if ('action' in result) {
    return '已选择第' + (result.index + 1) + '项：' + String(result.action.name)
  }

  const reasons = {
    cancel: '点击取消',
    overlay: '点击遮罩',
    back: '按下返回键',
    programmatic: '程序关闭',
  }
  return '已关闭：' + reasons[result.reason]
}

export default function Imperative() {
  const actionSheet = useActionSheet()
  const [resultText, setResultText] = useState('尚未打开操作面板。')

  const showWithHook = async () => {
    try {
      const result = await actionSheet.show({
        title: '请选择操作',
        actions: [{ name: '归档' }, { name: '删除', destructive: true }],
      })
      setResultText('useActionSheet：' + formatResult(result))
    } catch (error) {
      setResultText('useActionSheet 失败：' + String(error))
    }
  }

  const showWithService = async () => {
    try {
      const result = await actionSheetService.show({
        title: '请选择操作',
        actions: [{ name: '复制链接' }, { name: '移至收藏' }],
      })
      setResultText('服务：' + formatResult(result))
    } catch (error) {
      setResultText('服务失败：' + String(error))
    }
  }

  return (
    <>
      <ActionSheetServiceBridge service={actionSheetService} />
      <View style={{ gap: 12 }}>
        <Space wrap>
          <Button onPress={() => void showWithHook()}>useActionSheet</Button>
          <Button variant="outlined" onPress={() => void showWithService()}>
            服务
          </Button>
        </Space>
        <Text>最近结果：{resultText}</Text>
      </View>
    </>
  )
}
