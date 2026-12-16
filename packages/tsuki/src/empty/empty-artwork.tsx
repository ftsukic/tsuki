import { useId } from 'react'
import type { ReactElement } from 'react'
import {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Svg,
} from 'react-native-svg'
import { useTsukiTheme } from '../theme/theme'
import type { EmptyImagePreset } from './types'

interface EmptyArtworkProps {
  preset: EmptyImagePreset
}

interface ArtworkPalette {
  white: string
  surface: string
  fill: string
  fillLight: string
  building: string
  buildingLight: string
  blueGray: string
  border: string
  gray: string
}

function getPalette(isDark: boolean): ArtworkPalette {
  if (isDark) {
    return {
      white: '#303236',
      surface: '#292B2F',
      fill: '#25272B',
      fillLight: '#2B2D31',
      building: '#303237',
      buildingLight: '#35373C',
      blueGray: '#37393F',
      border: '#1D1F23',
      gray: '#42444A',
    }
  }

  return {
    white: '#FFFFFF',
    surface: '#F7F8FA',
    fill: '#F2F3F5',
    fillLight: '#EEEEEE',
    building: '#EBEDF0',
    buildingLight: '#EAEDF0',
    blueGray: '#EAEDF1',
    border: '#DCDEE0',
    gray: '#D8D8D8',
  }
}

function gradientStops(
  from: string,
  to: string,
  fromOpacity?: number,
  toOpacity?: number,
): ReactElement[] {
  return [
    <Stop key="from" offset="0%" stopColor={from} stopOpacity={fromOpacity} />,
    <Stop key="to" offset="100%" stopColor={to} stopOpacity={toOpacity} />,
  ]
}

function ArtworkDefs({
  prefix,
  palette,
  preset,
}: {
  prefix: string
  palette: ArtworkPalette
  preset: EmptyImagePreset
}) {
  return (
    <Defs>
      {preset === 'default' ? (
        <>
          <LinearGradient id={`${prefix}-building`} x1="64%" y1="100%" x2="64%" y2="0%">
            {gradientStops(palette.white, palette.fill, 0.5)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-cloud`} x1="64%" y1="97%" x2="64%" y2="0%">
            {gradientStops(palette.fill, palette.fill, 0.3)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-material-paper`} x1="50%" y1="0%" x2="50%" y2="100%">
            {gradientStops(palette.fill, palette.border)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-material-lines`} x1="95%" y1="48%" x2="5.5%" y2="51%">
            {gradientStops(palette.blueGray, palette.border)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-material-footer`} x1="0%" y1="45%" x2="100%" y2="54%">
            {gradientStops(palette.blueGray, palette.border)}
          </LinearGradient>
        </>
      ) : null}
      {preset === 'error' ? (
        <>
          <LinearGradient id={`${prefix}-building`} x1="64%" y1="100%" x2="64%" y2="0%">
            {gradientStops(palette.white, palette.fill, 0.5)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-cloud`} x1="64%" y1="97%" x2="64%" y2="0%">
            {gradientStops(palette.fill, palette.fill, 0.3)}
          </LinearGradient>
          <RadialGradient id={`${prefix}-shadow`} cx="50%" cy="50%" rx="50%" ry="50%">
            {gradientStops(palette.building, palette.fill, undefined, 0.3)}
          </RadialGradient>
          <LinearGradient id={`${prefix}-error-cross`} x1="50%" y1="0%" x2="50%" y2="100%">
            {gradientStops(palette.blueGray, palette.border)}
          </LinearGradient>
        </>
      ) : null}
      {preset === 'network' ? (
        <>
          <LinearGradient id={`${prefix}-building`} x1="64%" y1="100%" x2="64%" y2="0%">
            {gradientStops(palette.white, palette.fill, 0.5)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-network-antenna`} x1="50%" y1="0%" x2="50%" y2="84%">
            {gradientStops(palette.building, palette.border, undefined, 0)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-network-signal`} x1="100%" y1="0%" x2="100%" y2="100%">
            {gradientStops(palette.buildingLight, palette.border)}
          </LinearGradient>
          <RadialGradient id={`${prefix}-ground`} cx="50%" cy="0%" rx="50%" ry="100%">
            {gradientStops(palette.building, palette.white, undefined, 0)}
          </RadialGradient>
        </>
      ) : null}
      {preset === 'search' ? (
        <>
          <LinearGradient id={`${prefix}-building`} x1="64%" y1="100%" x2="64%" y2="0%">
            {gradientStops(palette.white, palette.fill, 0.5)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-cloud`} x1="64%" y1="97%" x2="64%" y2="0%">
            {gradientStops(palette.fill, palette.fill, 0.3)}
          </LinearGradient>
          <RadialGradient id={`${prefix}-shadow`} cx="50%" cy="50%" rx="50%" ry="50%">
            {gradientStops(palette.building, palette.fill, undefined, 0.3)}
          </RadialGradient>
          <LinearGradient id={`${prefix}-search-handle-short`} x1="50%" y1="100%" x2="50%" y2="0%">
            {gradientStops(palette.fillLight, palette.gray)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-search-handle-long`} x1="100%" y1="50%" x2="100%" y2="50%">
            {gradientStops(palette.fill, palette.border)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-search-ring`} x1="50%" y1="0%" x2="50%" y2="100%">
            {gradientStops(palette.fill, palette.border)}
          </LinearGradient>
          <LinearGradient id={`${prefix}-search-glass`} x1="50%" y1="0%" x2="50%" y2="100%">
            {gradientStops(palette.white, palette.surface)}
          </LinearGradient>
        </>
      ) : null}
    </Defs>
  )
}

function Building({ prefix }: { prefix: string }) {
  return (
    <G opacity={0.8}>
      <Path d="M36 131V53H16v20H2v58h34z" fill={`url(#${prefix}-building)`} />
      <Path d="M123 15h22v14h9v77h-31V15z" fill={`url(#${prefix}-building)`} />
    </G>
  )
}

function Cloud({ prefix }: { prefix: string }) {
  return (
    <G opacity={0.8}>
      <Path
        d="M87 6c3 0 7 3 8 6a8 8 0 1 1-1 16H80a7 7 0 0 1-8-6c0-4 3-7 6-7 0-5 4-9 9-9Z"
        fill={`url(#${prefix}-cloud)`}
      />
      <Path
        d="M19 23c2 0 3 1 4 3 2 0 4 2 4 4a4 4 0 0 1-4 3v1h-7v-1l-1 1c-2 0-3-2-3-4 0-1 1-3 3-3 0-2 2-4 4-4Z"
        fill={`url(#${prefix}-cloud)`}
      />
    </G>
  )
}

function MaterialArtwork({ prefix, palette }: { prefix: string; palette: ArtworkPalette }) {
  return (
    <>
      <G x={36} y={50} fill="none">
        <G x={8}>
          <Rect fill={palette.building} opacity={0.6} x={38} y={13} width={36} height={53} rx={2} />
          <Rect fill={`url(#${prefix}-material-paper)`} width={64} height={66} rx={2} />
          <Rect fill={palette.white} x={6} y={6} width={52} height={55} rx={1} />
          <G x={15} y={17} fill={`url(#${prefix}-material-lines)`}>
            <Rect width={34} height={6} rx={1} />
            <Path d="M0 14h34v6H0z" />
            <Rect y={28} width={34} height={6} rx={1} />
          </G>
        </G>
        <Rect fill={`url(#${prefix}-material-footer)`} y={61} width={88} height={28} rx={1} />
        <Rect fill={palette.surface} x={29} y={72} width={30} height={6} rx={1} />
      </G>
    </>
  )
}

function ErrorArtwork({ prefix }: { prefix: string }) {
  return (
    <>
      <Ellipse fill={`url(#${prefix}-shadow)`} opacity={0.8} cx={80} cy={140} rx={46} ry={8} />
      <Path
        d="m59 60 21 21 21-21h3l9 9v3L92 93l21 21v3l-9 9h-3l-21-21-21 21h-3l-9-9v-3l21-21-21-21v-3l9-9h3Z"
        fill={`url(#${prefix}-error-cross)`}
      />
    </>
  )
}

function NetworkArtwork({ prefix, palette }: { prefix: string; palette: ArtworkPalette }) {
  return (
    <G fill="none">
      <Building prefix={prefix} />
      <Path fill={`url(#${prefix}-ground)`} d="M0 139h160v21H0z" />
      <Path
        d="M80 54a7 7 0 0 1 3 13v27l-2 2h-2a2 2 0 0 1-2-2V67a7 7 0 0 1 3-13z"
        fill={`url(#${prefix}-network-antenna)`}
      />
      <G opacity={0.6} strokeLinecap="round" strokeWidth={7}>
        <Path d="M64 47a19 19 0 0 0-5 13c0 5 2 10 5 13" stroke={`url(#${prefix}-network-signal)`} />
        <Path d="M53 36a34 34 0 0 0 0 48" stroke={`url(#${prefix}-network-signal)`} />
        <Path d="M95 73a19 19 0 0 0 6-13c0-5-2-9-6-13" stroke={`url(#${prefix}-network-signal)`} />
        <Path d="M106 84a34 34 0 0 0 0-48" stroke={`url(#${prefix}-network-signal)`} />
      </G>
      <G x={31} y={105}>
        <Rect fill={palette.building} width={98} height={34} rx={2} />
        <Rect fill={palette.white} x={9} y={8} width={80} height={18} rx={1.1} />
        <Rect fill={palette.building} x={15} y={12} width={18} height={6} rx={1.1} />
      </G>
    </G>
  )
}

function SearchArtwork({ prefix }: { prefix: string }) {
  return (
    <>
      <Ellipse fill={`url(#${prefix}-shadow)`} opacity={0.8} cx={80} cy={140} rx={46} ry={8} />
      <G rotation={-45} originX={113} originY={-4} fill="none">
        <Rect
          fill={`url(#${prefix}-search-handle-short)`}
          x={24}
          y={52.8}
          width={5.8}
          height={19}
          rx={1}
        />
        <Rect
          fill={`url(#${prefix}-search-handle-long)`}
          x={22.1}
          y={67.3}
          width={9.9}
          height={28}
          rx={1}
        />
        <Circle stroke={`url(#${prefix}-search-ring)`} strokeWidth={8} cx={27} cy={27} r={27} />
        <Circle fill={`url(#${prefix}-search-glass)`} cx={27} cy={27} r={16} />
        <Path
          d="M37 7c-8 0-15 5-16 12"
          stroke={`url(#${prefix}-search-ring)`}
          strokeWidth={3}
          opacity={0.5}
          strokeLinecap="round"
          rotation={45}
          originX={29}
          originY={13}
        />
      </G>
    </>
  )
}

export function EmptyArtwork({ preset }: EmptyArtworkProps) {
  const { scheme } = useTsukiTheme()
  const palette = getPalette(scheme === 'dark')
  const id = useId()
  const prefix = `empty-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <Svg
      accessible={false}
      pointerEvents="none"
      width="100%"
      height="100%"
      viewBox="0 0 160 160"
      preserveAspectRatio="xMidYMid meet"
    >
      <ArtworkDefs prefix={prefix} palette={palette} preset={preset} />
      {preset !== 'network' ? <Building prefix={prefix} /> : null}
      {preset === 'default' || preset === 'error' || preset === 'search' ? (
        <Cloud prefix={prefix} />
      ) : null}
      {preset === 'default' ? <MaterialArtwork prefix={prefix} palette={palette} /> : null}
      {preset === 'error' ? <ErrorArtwork prefix={prefix} /> : null}
      {preset === 'network' ? <NetworkArtwork prefix={prefix} palette={palette} /> : null}
      {preset === 'search' ? <SearchArtwork prefix={prefix} /> : null}
    </Svg>
  )
}
