/**
 * @title 组织架构路径
 * @description 浏览较长的组织层级，并突出显示当前部门。
 */
import { Breadcrumb, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function OrganizationPath() {
  const [selected, setSelected] = useState('信息部')

  return (
    <View style={{ gap: 8 }}>
      <Breadcrumb
        items={[
          { title: '组织架构' },
          { title: '万安集团' },
          { title: '浙江万安科技股份有限公司' },
          { title: '信息部' },
        ]}
        maxItemWidth={160}
        onItemPress={(item) => setSelected(String(item.title))}
      />
      <Text>当前查看：{selected}</Text>
    </View>
  )
}
