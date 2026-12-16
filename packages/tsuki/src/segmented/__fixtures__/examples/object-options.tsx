/**
 * @title 对象选项
 * @description 添加图标并禁用不可用的选项。
 */
import { Segmented } from '@ftsukic/tsuki'
import { Text } from 'react-native'

export default function ObjectOptions() {
  return (
    <Segmented
      defaultValue="all"
      options={[
        { label: '全部', value: 'all', icon: <Text>◉</Text> },
        { label: '未读', value: 'unread', icon: <Text>●</Text> },
        { label: '已归档', value: 'archived', disabled: true },
      ]}
    />
  )
}
