import { Text, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import { useTsukiTheme } from '../theme/theme'
import type { EmptyImagePreset } from './types'

interface EmptyArtworkProps {
  preset: EmptyImagePreset
}

const ARTWORK_STYLE: ViewStyle = {
  alignItems: 'center',
  height: 88,
  justifyContent: 'center',
  position: 'relative',
  width: 112,
}

function Shape({ style, color }: { style: ViewStyle; color: string }) {
  return <View style={[{ backgroundColor: color }, style]} />
}

export function EmptyArtwork({ preset }: EmptyArtworkProps) {
  const { semantic } = useTsukiTheme()
  const primary = semantic.colorPrimary
  const muted = semantic.colorMuted
  const border = semantic.colorBorder

  return (
    <View accessible={false} pointerEvents="none" style={ARTWORK_STYLE}>
      <Shape
        color={primary}
        style={{
          borderRadius: 40,
          height: 76,
          left: 10,
          opacity: 0.1,
          position: 'absolute',
          top: 4,
          width: 76,
        }}
      />
      {preset === 'default' ? (
        <>
          <Shape
            color={semantic.colorSurfaceElevated}
            style={{
              borderColor: border,
              borderRadius: 8,
              borderWidth: 1,
              height: 52,
              left: 38,
              position: 'absolute',
              top: 18,
              width: 40,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 2,
              height: 4,
              left: 46,
              opacity: 0.65,
              position: 'absolute',
              top: 31,
              width: 24,
            }}
          />
          <Shape
            color={muted}
            style={{
              borderRadius: 2,
              height: 3,
              left: 46,
              opacity: 0.4,
              position: 'absolute',
              top: 41,
              width: 18,
            }}
          />
          <Shape
            color={muted}
            style={{
              borderRadius: 2,
              height: 3,
              left: 46,
              opacity: 0.3,
              position: 'absolute',
              top: 49,
              width: 22,
            }}
          />
        </>
      ) : null}
      {preset === 'search' ? (
        <>
          <Shape
            color="transparent"
            style={{
              borderColor: primary,
              borderRadius: 24,
              borderWidth: 6,
              height: 44,
              left: 33,
              position: 'absolute',
              top: 17,
              width: 44,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 3,
              height: 8,
              left: 71,
              position: 'absolute',
              top: 58,
              transform: [{ rotate: '45deg' }],
              width: 25,
            }}
          />
          <Shape
            color={semantic.colorSurfaceElevated}
            style={{
              borderRadius: 20,
              height: 23,
              left: 43,
              position: 'absolute',
              top: 27,
              width: 23,
            }}
          />
        </>
      ) : null}
      {preset === 'network' ? (
        <>
          <Shape
            color={border}
            style={{ height: 4, left: 34, position: 'absolute', top: 40, width: 46 }}
          />
          <Shape
            color={border}
            style={{ height: 36, left: 55, position: 'absolute', top: 24, width: 4 }}
          />
          <Shape
            color={semantic.colorSurfaceElevated}
            style={{
              borderColor: primary,
              borderRadius: 12,
              borderWidth: 4,
              height: 28,
              left: 43,
              position: 'absolute',
              top: 29,
              width: 28,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 8,
              height: 16,
              left: 20,
              position: 'absolute',
              top: 34,
              width: 16,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 8,
              height: 16,
              left: 76,
              position: 'absolute',
              top: 34,
              width: 16,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 8,
              height: 16,
              left: 49,
              position: 'absolute',
              top: 11,
              width: 16,
            }}
          />
          <Shape
            color={primary}
            style={{
              borderRadius: 8,
              height: 16,
              left: 49,
              position: 'absolute',
              top: 62,
              width: 16,
            }}
          />
        </>
      ) : null}
      {preset === 'error' ? (
        <>
          <Shape
            color={semantic.colorSurfaceElevated}
            style={{
              borderColor: semantic.colorDanger,
              borderRadius: 32,
              borderWidth: 6,
              height: 62,
              left: 25,
              position: 'absolute',
              top: 13,
              width: 62,
            }}
          />
          <Text
            accessible={false}
            style={{
              color: semantic.colorDanger,
              fontSize: 40,
              fontWeight: '700',
              left: 47,
              lineHeight: 48,
              position: 'absolute',
              top: 17,
            }}
          >
            !
          </Text>
        </>
      ) : null}
    </View>
  )
}
