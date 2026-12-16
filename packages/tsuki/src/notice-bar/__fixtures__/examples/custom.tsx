/**
 * @title 语义样式与主题令牌
 * @description 应用局部 NoticeBar 令牌、指定颜色、自定义图标和样式槽位。
 */
import { ConfigProvider, Icon, NoticeBar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: {
          NoticeBar: {
            minHeight: 48,
            paddingHorizontal: 20,
            paddingVertical: 10,
            fontSize: 15,
            lineHeight: 22,
            iconSize: 18,
          },
        },
      }}
    >
      <View style={{ gap: 14 }}>
        <NoticeBar
          tone="info"
          leftIcon={<Icon name="InfoCircleOutlined" size={18} color="#165DFF" />}
          rightIcon={<Icon name="RightOutlined" size={16} color="#165DFF" />}
          text="信息通知使用加宽后的令牌尺寸。"
          classNames={{ root: 'rounded-xl' }}
          styles={{ text: { fontWeight: '600' } }}
        />
        <NoticeBar
          tone="success"
          color="#0B6E1F"
          backgroundColor="#DDFBE2"
          text="指定颜色和 backgroundColor 会覆盖语义色板。"
        />
        <NoticeBar
          tone="danger"
          closable
          closeAccessibilityLabel="关闭通知"
          text="关闭按钮使用相同的语义前景色。"
        />
      </View>
    </ConfigProvider>
  )
}
