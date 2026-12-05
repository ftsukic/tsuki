import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import type { ScrollViewProps } from 'react-native'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'

export interface FixtureOverviewItem {
  id: string
  title: string
  description: string
  render: () => ReactNode
}

export interface FixtureOverviewProps {
  items: readonly FixtureOverviewItem[]
  fullBleedExamples?: boolean
  mode?: 'all' | 'single'
  ScrollComponent?: ComponentType<ScrollViewProps>
}

const CONTENT_PADDING = 20

export function FixtureOverview({
  items,
  fullBleedExamples = false,
  mode = 'all',
  ScrollComponent = ScrollView,
}: FixtureOverviewProps) {
  const { semantic } = useTsukiTheme()
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? '')

  if (items.length === 0) return null

  if (mode === 'single') {
    const selected = items.find((item) => item.id === selectedId) ?? items[0]

    return (
      <View style={[styles.singleOverview, { backgroundColor: semantic.colorBackground }]}>
        <View
          style={[
            styles.selectorHeader,
            {
              backgroundColor: semantic.colorSurface,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: semantic.colorBorder,
            },
          ]}
        >
          <Text style={[styles.selectorLabel, { color: semantic.colorForeground }]}>选择示例</Text>
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectorContent}
          >
            {items.map((item) => {
              const isSelected = item.id === selected.id

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelectedId(item.id)}
                  style={[
                    styles.selectorItem,
                    {
                      borderColor: isSelected ? semantic.colorPrimary : semantic.colorBorder,
                      backgroundColor: isSelected ? semantic.colorPrimary : semantic.colorSurface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.selectorText,
                      {
                        color: isSelected
                          ? semantic.colorPrimaryForeground
                          : semantic.colorForeground,
                      },
                      isSelected && styles.selectorTextSelected,
                    ]}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              )
            })}
          </ScrollView>
          <Text style={[styles.selectedDescription, { color: semantic.colorMuted }]} selectable>
            {selected.description}
          </Text>
        </View>
        <ScrollComponent
          style={styles.exampleViewport}
          contentContainerStyle={styles.singleContent}
          keyboardShouldPersistTaps="handled"
        >
          <View key={selected.id} style={styles.singleBody}>
            {selected.render()}
          </View>
        </ScrollComponent>
      </View>
    )
  }

  return (
    <ScrollComponent
      keyboardShouldPersistTaps="handled"
      style={[styles.allOverview, { backgroundColor: semantic.colorBackground }]}
      contentContainerStyle={styles.allContent}
    >
      {items.map((item) => (
        <View key={item.id} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: semantic.colorForeground }]}>
            {item.title}
          </Text>
          <Text style={[styles.sectionDescription, { color: semantic.colorMuted }]} selectable>
            {item.description}
          </Text>
          {fullBleedExamples ? (
            <View style={styles.fullBleedExample}>{item.render()}</View>
          ) : (
            item.render()
          )}
        </View>
      ))}
    </ScrollComponent>
  )
}

const styles = StyleSheet.create({
  allContent: {
    gap: 28,
    padding: CONTENT_PADDING,
  },
  allOverview: {
    flex: 1,
  },
  exampleViewport: {
    flex: 1,
    minHeight: 0,
  },
  fullBleedExample: {
    marginHorizontal: -CONTENT_PADDING,
  },
  section: {
    gap: 12,
  },
  sectionDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  selectedDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  selectorContent: {
    gap: 8,
  },
  selectorHeader: {
    gap: 10,
    padding: 16,
  },
  selectorItem: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectorText: {
    fontSize: 13,
  },
  selectorTextSelected: {
    fontWeight: '600',
  },
  singleBody: {
    flexGrow: 1,
    gap: 12,
  },
  singleContent: {
    gap: 12,
    padding: 16,
  },
  singleOverview: {
    flex: 1,
    minHeight: 0,
  },
})
