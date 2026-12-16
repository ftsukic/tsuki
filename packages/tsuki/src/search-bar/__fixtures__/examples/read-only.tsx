/**
 * @title 只读搜索入口
 * @description 将不可编辑的搜索框用作按钮，并展示居中的胶囊形入口。
 */
import { SearchBar, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function SearchBarReadOnlyExample() {
  const [opened, setOpened] = useState(false)
  const [capsuleOpened, setCapsuleOpened] = useState(false)

  return (
    <View style={{ gap: 12 }}>
      <SearchBar
        accessibilityLabel="选择分类"
        value="全部分类"
        readOnly
        onPress={() => setOpened(true)}
      />
      <SearchBar
        accessibilityLabel="打开全局搜索"
        shape="round"
        readOnly
        align="center"
        placeholder="搜索联系人、群聊或消息"
        onPress={() => setCapsuleOpened(true)}
      />
      <Text className="text-tsuki-muted">
        {opened ? '已打开分类选择器。' : '点击此处选择分类。'}
      </Text>
      <Text className="text-tsuki-muted">
        {capsuleOpened ? '已打开全局搜索。' : '点击居中的胶囊入口开始搜索。'}
      </Text>
    </View>
  )
}
