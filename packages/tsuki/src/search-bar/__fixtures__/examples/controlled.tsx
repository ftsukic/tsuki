/**
 * @title 受控搜索
 * @description 将查询词保存在页面状态中，并处理提交的内容。
 */
import { SearchBar, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function SearchBarControlledExample() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')

  return (
    <View style={{ gap: 8 }}>
      <SearchBar
        accessibilityLabel="搜索联系人"
        placeholder="姓名或手机号"
        value={query}
        onChange={setQuery}
        onSubmit={setSubmitted}
      />
      <Text>{submitted ? '最近搜索：' + submitted : '输入并提交搜索内容。'}</Text>
    </View>
  )
}
