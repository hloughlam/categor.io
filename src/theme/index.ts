export const colors = {
  ink: '#06110C',
  inkElevated: '#0C1C16',
  inkSoft: '#15261D',
  line: '#1C3328',
  cream: '#F3EBD4',
  creamMuted: '#C9C0A4',
  muted: '#8AA58A',
  gold: '#D4B45A',
  goldDeep: '#B8923A',
  coral: '#D4733A',
  coralDeep: '#B85A28',
  mint: '#6FBF90',
  lilac: '#B5A6E8',
  sky: '#6EC4E8',
  rose: '#E07A8A',
  bark: '#3A2818',
  barkDeep: '#24160C',
  moss: '#3E6A4E',
  sage: '#8AA58A',
  overlay: 'rgba(4, 12, 20, 0.18)',
  panel: 'rgba(6, 16, 24, 0.86)',
  stage: 'rgba(4, 12, 20, 0.50)',
  hud: 'rgba(6, 16, 24, 0.94)',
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
  sm: 8,
  md: 12,
  lg: 16,
  pill: 12,
} as const;

export const fonts = {
  display: 'PressStart2P_400Regular',
  body: 'NunitoSans_400Regular',
  medium: 'NunitoSans_500Medium',
  semibold: 'NunitoSans_600SemiBold',
  bold: 'NunitoSans_700Bold',
} as const;

export const layout = {
  maxWidth: 620,
  wideMax: 1120,
  wideBreakpoint: 820,
} as const;

export const motion = {
  intro: 900,
  enter: 380,
  stamp: 220,
  score: 1400,
} as const;

export const panelStyle = {
  backgroundColor: colors.panel,
  borderRadius: radius.md,
} as const;
