import {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { PlaygroundScreen } from '../../playground-screen'

interface LabScrollControls {
  setEnabled: (enabled: boolean) => void
}

const LabScrollContext = createContext<LabScrollControls | null>(null)

export function useLabScrollControls() {
  return useContext(LabScrollContext)
}

interface LabScreenProps extends PropsWithChildren {
  title: string
  description: string
  action?: ReactNode
}

export function LabScreen({ title, description, action, children }: LabScreenProps) {
  const [scrollEnabled, setScrollEnabled] = useState(true)
  const scrollControls = useMemo(() => ({ setEnabled: setScrollEnabled }), [])

  return (
    <PlaygroundScreen title={title} subtitle={description}>
      <LabScrollContext.Provider value={scrollControls}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={false}
        >
          {action}
          {children}
        </ScrollView>
      </LabScrollContext.Provider>
    </PlaygroundScreen>
  )
}

export function LabSection({
  title,
  description,
  children,
}: PropsWithChildren<{ title: string; description?: string }>) {
  const { semantic: token } = useTsukiTheme()

  return (
    <View
      style={[
        styles.section,
        { backgroundColor: token.colorSurface, borderColor: token.colorBorder },
      ]}
    >
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {description ? (
          <Text style={[styles.sectionDescription, { color: token.colorMuted }]}>
            {description}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 16, gap: 14 },
  section: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  sectionHeading: { gap: 4 },
  sectionTitle: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
  sectionDescription: { fontSize: 13, lineHeight: 19 },
})
