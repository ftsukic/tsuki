/**
 * @title 滚动与拖动协调
 * @description 通过长列表测试面板关闭，并比较拖动面板或仅拖动把手的区域设置。
 */
import { useState } from 'react'
import { Button, PopupSwiper, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupSwiperScroll() {
  const [visible, setVisible] = useState(false)
  const [handleOnly, setHandleOnly] = useState(false)

  return (
    <>
      <Space direction="vertical" gap={8}>
        <Button onPress={() => setVisible(true)}>打开可滚动面板</Button>
        <Button size="small" variant="outlined" onPress={() => setHandleOnly((value) => !value)}>
          {handleOnly ? '拖动区域：把手' : '拖动区域：面板'}
        </Button>
      </Space>
      <PopupSwiper
        closeable
        dragArea={handleOnly ? 'handle' : 'panel'}
        onPressOverlay={() => setVisible(false)}
        position="bottom"
        round
        scrollable
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 8, padding: 20 }}>
          <Text className="text-lg font-semibold">先滚动内容，再从顶部向下拖动</Text>
          <Text>面板模式会协调滚动和拖动；把手模式仅通过顶部把手拖动。</Text>
          {Array.from({ length: 26 }, (_, index) => (
            <Text key={index} className="border-b border-tsuki-border py-3">
              滚动条目 {index + 1}
            </Text>
          ))}
          <Button onPress={() => setVisible(false)}>关闭面板</Button>
        </View>
      </PopupSwiper>
    </>
  )
}
