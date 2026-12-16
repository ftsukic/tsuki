/**
 * @title 嵌套浮层
 * @description 在同一 Root 中已显示的面板上方打开 Dialog 和 Portal。
 */
import { useState } from 'react'
import { Button, Dialog, Popup, Portal, Surface, Text } from '@ftsukic/tsuki'

export default function PopupNestedOverlay() {
  const [popupVisible, setPopupVisible] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [portalVisible, setPortalVisible] = useState(false)

  const closeAll = () => {
    setPopupVisible(false)
    setDialogVisible(false)
    setPortalVisible(false)
  }

  return (
    <>
      <Button onPress={() => setPopupVisible(true)}>打开面板</Button>
      <Popup
        position="bottom"
        visible={popupVisible}
        onVisibleChange={(nextVisible) => {
          if (nextVisible) {
            setPopupVisible(true)
          } else {
            closeAll()
          }
        }}
      >
        <Surface className="m-4 gap-3 p-4">
          <Text>所有条目共用当前 Root Host。</Text>
          <Button onPress={() => setDialogVisible(true)}>打开对话框</Button>
          <Button onPress={() => setPortalVisible((value) => !value)}>
            {portalVisible ? '移除 Portal' : '显示 Portal'}
          </Button>
          <Button variant="outlined" onPress={closeAll}>
            关闭面板及其 Portal
          </Button>
        </Surface>
      </Popup>
      <Dialog
        visible={dialogVisible}
        onVisibleChange={setDialogVisible}
        title="嵌套对话框"
        message="Dialog 显示在面板上方。"
        showCancelButton
      />
      {portalVisible ? (
        <Portal>
          <Surface className="absolute left-4 right-4 top-16 gap-3 p-4" bordered>
            <Text>Portal 浮层位于面板上方。</Text>
            <Button onPress={() => setPortalVisible(false)}>隐藏 Portal</Button>
          </Surface>
        </Portal>
      ) : null}
    </>
  )
}
