/**
 * @title 自定义主题与样式
 * @description 覆盖操作栏主题 token，并关闭分隔线、启用轻阴影和调整按钮间距。
 */
import { ActionBar, Button, ConfigProvider, Surface, Text } from '@ftsukic/tsuki'

export default function Custom() {
  return (
    <ConfigProvider
      theme={{
        components: {
          ActionBar: {
            backgroundColor: '#ffffff',
            borderColor: '#d9d9d9',
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 12,
            gap: 8,
          },
        },
      }}
    >
      <Surface bordered padding={0} radius={12} style={{ height: 200, position: 'relative' }}>
        <Text className="p-4 text-tsuki-muted">提交操作也可以加入说明或状态。</Text>
        <ActionBar
          bordered={false}
          shadow
          classNames={{ root: 'rounded-t-2xl' }}
          styles={{ root: { borderTopLeftRadius: 16, borderTopRightRadius: 16 } }}
        >
          <Button variant="secondary">稍后</Button>
          <Button style={{ flex: 1 }}>提交表单</Button>
        </ActionBar>
      </Surface>
    </ConfigProvider>
  )
}
