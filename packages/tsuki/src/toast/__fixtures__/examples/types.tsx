/**
 * @title 提示类型
 * @description 查看普通、加载、成功和失败提示的不同样式。
 */
import { Button, Space, Toast } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { ToastType } from '@ftsukic/tsuki'

export default function Types() {
  const [type, setType] = useState<ToastType>('text')
  const labels: Record<ToastType, string> = {
    text: '普通',
    loading: '加载中',
    success: '成功',
    fail: '失败',
  }
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Space wrap>
        {(['text', 'loading', 'success', 'fail'] as const).map((nextType) => (
          <Button
            key={nextType}
            variant="outlined"
            onPress={() => {
              setType(nextType)
              setVisible(true)
            }}
          >
            {labels[nextType]}
          </Button>
        ))}
        <Button variant="ghost" disabled={!visible} onPress={() => setVisible(false)}>
          关闭当前 Toast
        </Button>
      </Space>
      <Toast
        visible={visible}
        onVisibleChange={setVisible}
        type={type}
        duration={type === 'loading' ? 0 : 1600}
        message={
          type === 'loading'
            ? '正在保存…'
            : type === 'success'
              ? '保存成功'
              : type === 'fail'
                ? '保存失败，请重试'
                : '草稿已更新'
        }
      />
    </>
  )
}
