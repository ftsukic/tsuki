/**
 * @title 受控标签与多列选择器
 * @description 由外部控制 activeTab，同时保留多列 Picker 步骤中的选择值。
 */
import { useState } from 'react'
import { Button, Picker, PickerGroup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const sizes = [
  { label: '小号', value: 'small' },
  { label: '中号', value: 'medium' },
  { label: '大号', value: 'large' },
]
const materials = [
  { label: '棉', value: 'cotton' },
  { label: '羊毛', value: 'wool' },
]
const counts = [1, 2, 3, 4]

export default function Controlled() {
  const [activeTab, setActiveTab] = useState(0)
  const [summary, setSummary] = useState('尚未确认选择。')
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          size="small"
          variant={activeTab === 0 ? 'solid' : 'secondary'}
          onPress={() => setActiveTab(0)}
        >
          规格
        </Button>
        <Button
          size="small"
          variant={activeTab === 1 ? 'solid' : 'secondary'}
          onPress={() => setActiveTab(1)}
        >
          数量
        </Button>
      </View>
      <Text className="text-tsuki-muted">当前步骤：{activeTab + 1} / 2</Text>
      <PickerGroup
        title="配置商品"
        tabs={['规格', '数量']}
        activeTab={activeTab}
        onChange={setActiveTab}
        classNames={{ root: 'overflow-hidden rounded-xl border border-tsuki-border' }}
        onConfirm={(selections) => {
          const specs = selections[0]?.values ?? []
          const quantity = selections[1]?.values ?? []
          const formattedSpecs = specs.map((item) =>
            item === 'small'
              ? '小号'
              : item === 'medium'
                ? '中号'
                : item === 'large'
                  ? '大号'
                  : item === 'cotton'
                    ? '棉'
                    : item === 'wool'
                      ? '羊毛'
                      : String(item),
          )
          setSummary(`已选择：${formattedSpecs.join(' / ')} × ${quantity.join('') || '0'}`)
        }}
      >
        <Picker columns={[sizes, materials]} defaultValue={['medium', 'cotton']} />
        <Picker columns={[counts]} defaultValue={[2]} />
      </PickerGroup>
      <Text className="text-tsuki-foreground">{summary}</Text>
    </View>
  )
}
