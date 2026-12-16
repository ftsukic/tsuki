/**
 * @title 主题 Token 与语义插槽
 * @description 覆盖 Collapse 的尺寸、时长、图标、标题、值、主体和内容样式。
 */
import { Collapse, ConfigProvider, Icon, Surface, Text } from '@ftsukic/tsuki'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: {
          Collapse: {
            headerMinHeight: 56,
            paddingHorizontal: 20,
            paddingVertical: 14,
            titleFontSize: 16,
            titleLineHeight: 24,
            contentFontSize: 14,
            contentLineHeight: 22,
            iconSize: 18,
            animationDuration: 300,
          },
        },
      }}
    >
      <Surface padding={0} radius={12} bordered>
        <Collapse bordered={false} defaultValue="design">
          <Collapse.Item
            name="design"
            title="设计评审"
            value="4 条评论"
            icon={<Icon name="InfoCircleOutlined" size={18} />}
            styles={{
              header: { paddingHorizontal: 20 },
              title: { fontWeight: '600' },
              value: { color: '#722ED1' },
              body: { paddingHorizontal: 20, paddingVertical: 16 },
              content: { color: '#4E5969' },
            }}
          >
            <Text>交付前请检查更新后的间距、字体排版和颜色对比度。</Text>
          </Collapse.Item>
          <Collapse.Item
            name="handoff"
            title="交付检查清单"
            value="已就绪"
            icon={<Icon name="CheckOutlined" size={18} />}
            styles={{
              header: { paddingHorizontal: 20 },
              title: { fontWeight: '600' },
              value: { color: '#722ED1' },
              body: { paddingHorizontal: 20, paddingVertical: 16 },
            }}
          >
            <Text>Token、语义插槽、Fixture 和文档均已准备就绪。</Text>
          </Collapse.Item>
        </Collapse>
      </Surface>
    </ConfigProvider>
  )
}
