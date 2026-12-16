/**
 * @title 自定义内容与页脚
 * @description 使用组合内容替换提示消息，并自定义页脚。
 */
import { Button, Dialog, Text } from '@ftsukic/tsuki'
import { useState } from 'react'

const paragraphs = [
  '自定义正文可以包含任意 React Native 视图。本示例使用较长且可滚动的正文，同时固定标题和页脚。',
  '这种布局适合展示补充信息、审核备注，或需要比简短消息更多空间的内容。',
  '正文由原生 ScrollView 承载，可组合文本、按钮、表单、图片和其他视图。',
  '固定页脚可让主要操作始终可用，方便用户在小屏幕上浏览长内容。',
  '自定义正文可以包含任意 React Native 视图。本示例使用较长且可滚动的正文，同时固定标题和页脚。',
  '这种布局适合展示补充信息、审核备注，或需要比简短消息更多空间的内容。',
  '正文由原生 ScrollView 承载，可组合文本、按钮、表单、图片和其他视图。',
  '更多内容位于下方。最后一段用于演示滚动对话框正文，同时保持标题和页脚固定。',
]

export default function DialogCustomContentExample() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>显示自定义内容</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="账户详情"
        message="此文本会被子节点替换。"
        footer={<Button onPress={() => setVisible(false)}>完成</Button>}
      >
        {paragraphs.map((paragraph, index) => (
          <Text key={`${paragraph}-${index}`} style={{ marginBottom: 12 }}>
            {paragraph}
          </Text>
        ))}
      </Dialog>
    </>
  )
}
