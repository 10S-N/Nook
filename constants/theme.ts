import { Platform } from 'react-native';

/**
 * Nook design tokens.
 * Warm, calm, trustworthy: cream paper, terracotta accents, soft sage.
 */
export const colors = {
  bg: '#FBF5EE',
  bgDeep: '#F4E9DC',
  surface: '#FFFFFF',
  surfaceAlt: '#F7EEE3',
  ink: '#33271F',
  inkSoft: '#5C4A3D',
  muted: '#8C7A6A',
  border: '#EADCCB',
  borderStrong: '#DCC9B4',
  primary: '#B65A38',
  primaryDark: '#8F4527',
  primarySoft: '#F7E3D7',
  sage: '#6F8A66',
  sageSoft: '#E8EEE2',
  gold: '#C79A3C',
  goldSoft: '#F7EDD6',
  danger: '#A8483A',
  dangerSoft: '#F6E1DC',
  white: '#FFFFFF',
  overlay: 'rgba(38, 26, 18, 0.55)',
  overlaySoft: 'rgba(38, 26, 18, 0.28)',
} as const;

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  xl: 32,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const font = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
} as const;

export const shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#6B4B2F',
      shadowOpacity: 0.1,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
    },
    android: { elevation: 4 },
    default: {},
  }),
  soft: Platform.select({
    ios: {
      shadowColor: '#6B4B2F',
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 2 },
    default: {},
  }),
} as const;

/** Rotating avatar tints for students and listers. */
export const avatarTints = ['#C96F4A', '#6F8A66', '#B48A4A', '#7E6A9C', '#4F7C8A', '#A85C6E'] as const;
