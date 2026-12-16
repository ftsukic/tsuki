import type { PropsWithChildren, ReactNode } from 'react'
import { useRouter } from 'expo-router'
import { Navbar, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

interface PlaygroundScreenProps extends PropsWithChildren {
  title: string
  subtitle?: string
  showBack?: boolean
  onBack?: () => void
  rightContent?: ReactNode
}

export function PlaygroundScreen({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightContent,
  children,
}: PlaygroundScreenProps) {
  const router = useRouter()
  const theme = useTsukiTheme()

  return (
    <View style={{ flex: 1, backgroundColor: theme.semantic.colorBackground }}>
      <Navbar
        title={title}
        subtitle={subtitle}
        showBack={showBack}
        backText="返回"
        backAccessibilityLabel="返回上一页"
        onBack={onBack ?? (() => router.back())}
        safeAreaInsetTop
        rightContent={rightContent}
      />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  )
}
