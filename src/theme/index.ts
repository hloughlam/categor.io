export const colors = {
  ink: '#0F1C16',
  inkElevated: '#173226',
  inkSoft: '#1E3D2E',
  line: '#3E6A4E',
  cream: '#F6ECD4',
  creamMuted: '#E8D9B0',
  muted: '#D7C89A',
  gold: '#E6C15A',
  goldDeep: '#C4922A',
  coral: '#E07A3D',
  coralDeep: '#C45E28',
  mint: '#6FCF97',
  lilac: '#C4B5FD',
  sky: '#7DD3FC',
  rose: '#FB7185',
  bark: '#4A2F1C',
  barkDeep: '#2A1A0E',
  moss: '#2F6B45',
  overlay: 'rgba(8, 18, 14, 0.52)',
  panel: 'rgba(12, 28, 20, 0.88)',
  stage: 'rgba(8, 16, 12, 0.78)',
  hud: 'rgba(10, 20, 15, 0.92)',
  white: '#FFFFFF',
} as const;

export const avatarPalette = [
  colors.coral,
  colors.gold,
  colors.mint,
  colors.lilac,
  colors.sky,
  colors.rose,
] as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 4,
  md: 6,
  lg: 8,
  pill: 8,
} as const;

export const fonts = {
  display: 'PixelifySans_700Bold',
  displayItalic: 'PixelifySans_400Regular',
  title: 'PixelifySans_600SemiBold',
  body: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;

export const layout = {
  maxWidth: 620,
  wideMax: 1120,
  wideBreakpoint: 820,
} as const;

export const panelStyle = {
  backgroundColor: colors.panel,
  borderWidth: 3,
  borderColor: colors.bark,
  borderRadius: radius.md,
} as const;
