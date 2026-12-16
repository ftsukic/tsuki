/**
 * @title 点击拦截与遮罩
 * @description 透明拦截会禁止背景点击；显示遮罩时，点击遮罩或提示即可关闭。
 */
import { Button, Space, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'

export default function Interaction() {
  const [blockingVisible, setBlockingVisible] = useState(false)
  const [overlayVisible, setOverlayVisible] = useState(false)
  return (
    <>
      <Space wrap>
        <Button onPress={() => setBlockingVisible(true)}>禁止背景点击</Button>
        <Button onPress={() => setOverlayVisible(true)}>显示背景遮罩</Button>
      </Space>
      <Toast
        visible={blockingVisible}
        onVisibleChange={setBlockingVisible}
        type="loading"
        message="加载中…"
        duration={2000}
        forbidClick
      />
      <Toast
        visible={overlayVisible}
        onVisibleChange={setOverlayVisible}
        message="点击遮罩或提示即可关闭"
        overlay
        forbidClick
        closeOnPressOverlay
        closeOnPress
        duration={0}
      />
    </>
  )
}
