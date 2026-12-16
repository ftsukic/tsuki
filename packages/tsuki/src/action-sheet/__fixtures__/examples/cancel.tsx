/**
 * @title 取消与关闭
 * @description 展示独立的取消行，并支持点击遮罩关闭。
 */
import { useRef, useState } from 'react'
import type { ActionSheetAction } from '@ftsukic/tsuki'
import { ActionSheet, Button, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Cancel() {
  const [visible, setVisible] = useState(false)
  const [showCancel, setShowCancel] = useState(true)
  const [lastResult, setLastResult] = useState('尚未操作')
  const selectedActionRef = useRef(false)

  const openWithCancel = () => {
    selectedActionRef.current = false
    setShowCancel(true)
    setVisible(true)
  }

  const openWithoutCancel = () => {
    selectedActionRef.current = false
    setShowCancel(false)
    setVisible(true)
  }

  const handleVisibleChange = (nextVisible: boolean) => {
    setVisible(nextVisible)
    if (nextVisible) {
      selectedActionRef.current = false
    } else if (!selectedActionRef.current) {
      setLastResult(
        showCancel
          ? '菜单已关闭（自定义取消按钮、遮罩或返回）'
          : '菜单已关闭（取消行已隐藏，可使用遮罩或返回）',
      )
    }
  }

  const recordAction = (action: ActionSheetAction, index: number) => {
    selectedActionRef.current = true
    setLastResult('第' + (index + 1) + '项：' + String(action.name))
  }

  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Space wrap>
        <Button variant="outlined" onPress={openWithCancel}>
          显示自定义取消
        </Button>
        <Button variant="ghost" onPress={openWithoutCancel}>
          隐藏取消行
        </Button>
      </Space>
      <Text>最近结果：{lastResult}</Text>
      <ActionSheet
        visible={visible}
        onVisibleChange={handleVisibleChange}
        title="选择目标位置"
        cancelText={showCancel ? '保留编辑' : null}
        actions={[
          { name: '移至归档', onPress: recordAction },
          { name: '移至废纸篓', onPress: recordAction },
        ]}
      />
    </View>
  )
}
