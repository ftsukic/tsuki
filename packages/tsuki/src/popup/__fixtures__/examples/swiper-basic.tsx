/**
 * @title 滑动关闭
 * @description 打开底部面板，可通过拖动、点击遮罩或关闭按钮将其关闭。
 */
import { useState } from 'react'
import { Button, PopupSwiper, Space, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopupSwiperBasic() {
  const [visible, setVisible] = useState(false)
  const [pixelThreshold, setPixelThreshold] = useState(false)
  const [lastClose, setLastClose] = useState('尚未关闭')

  return (
    <>
      <Space direction="vertical" gap={8}>
        <Button onPress={() => setVisible(true)}>打开滑动面板</Button>
        <Button
          size="small"
          variant="outlined"
          onPress={() => setPixelThreshold((value) => !value)}
        >
          {pixelThreshold ? '阈值：120 px' : '阈值：0.3 比例'}
        </Button>
        <Text>最近关闭方式：{lastClose}</Text>
      </Space>
      <PopupSwiper
        closeable
        distanceToClose={pixelThreshold ? 120 : 0.3}
        onPressOverlay={() => setLastClose('点击遮罩')}
        onSwipeClose={(direction) =>
          setLastClose(`向${{ top: '上', bottom: '下', left: '左', right: '右' }[direction]}滑动`)
        }
        position="bottom"
        round
        safeAreaInsetBottom
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
      >
        <View style={{ gap: 12, padding: 20 }}>
          <Text className="text-lg font-semibold">向下拖动面板即可关闭</Text>
          <Text>可以滑动、点击遮罩或使用关闭按钮。</Text>
          <Button
            onPress={() => {
              setLastClose('点击面板内按钮')
              setVisible(false)
            }}
          >
            关闭面板
          </Button>
        </View>
      </PopupSwiper>
    </>
  )
}
