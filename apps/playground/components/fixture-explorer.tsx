import { useState } from 'react'
import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, View } from 'react-native'
import { Cell, CellGroup, Empty, SearchBar, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { componentCatalog } from '@/fixtures/catalog'
import { componentCategories } from '@/fixtures/categories'
import { PlaygroundScreen } from './playground-screen'

export default function FixtureExplorer() {
  const router = useRouter()
  const theme = useTsukiTheme()
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLocaleLowerCase()
  const sections = componentCategories
    .map((section) => ({
      ...section,
      data: section.data.filter((item) =>
        [section.title, item.title, item.component, item.description]
          .join(' ')
          .toLocaleLowerCase()
          .includes(keyword),
      ),
    }))
    .filter((section) => section.data.length > 0)
  const resultCount = sections.reduce((count, section) => count + section.data.length, 0)

  return (
    <PlaygroundScreen title="组件库">
      <FlatList
        data={sections}
        keyExtractor={(section) => section.title}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.description, { color: theme.semantic.colorMuted }]}>
              浏览 50 个 v2 组件，按名称、分类或功能描述查找。
            </Text>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="搜索组件名称、分类或功能"
              accessibilityLabel="搜索组件"
              shape="round"
              clearable
            />
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>全部组件</Text>
              <Text style={{ color: theme.semantic.colorMuted }}>
                {resultCount} / {componentCatalog.length}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item: section }) => (
          <CellGroup
            title={section.title}
            extra={`${section.data.length} 个组件`}
            border={false}
            styles={{ body: styles.groupBody }}
          >
            {section.data.map((item) => (
              <Cell
                key={item.id}
                title={item.title}
                description={item.description}
                center
                showArrow
                onPress={() =>
                  router.push({ pathname: '/components/[id]', params: { id: item.id } })
                }
              />
            ))}
          </CellGroup>
        )}
        ListEmptyComponent={
          <Empty
            description="没有找到组件，试试其他名称或功能关键词。"
            image="search"
            style={styles.empty}
          />
        }
      />
    </PlaygroundScreen>
  )
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, gap: 16 },
  header: { gap: 16, paddingBottom: 4 },
  description: { fontSize: 14, lineHeight: 21 },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  groupBody: { borderRadius: 16, overflow: 'hidden' },
  empty: { marginTop: 48 },
})
