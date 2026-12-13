import { Easing } from 'react-native-reanimated';

export const colors = {
  void: '#050811',
  panel: 'rgba(10,20,40,0.85)',
  panelSolid: '#0A1428',
  cyan: '#00E5FF',
  cyanDim: 'rgba(0,229,255,0.4)',
  cyanFaint: 'rgba(0,229,255,0.08)',
  azure: '#2979FF',
  ink: '#E6F7FF',
  muted: '#7A8BA8',
  grid: 'rgba(41,121,255,0.07)',
  blood: '#FF1744',
  bloodDim: 'rgba(255,23,68,0.4)',
  bloodVoid: '#120406',
  gold: '#FFD54F',
} as const;

export const fonts = {
  display: 'Orbitron_700Bold',
  displayMed: 'Orbitron_500Medium',
  body: 'Rajdhani_500Medium',
  bodySemi: 'Rajdhani_600SemiBold',
  bodyBold: 'Rajdhani_700Bold',
} as const;

export const motion = {
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  press: 120,
  fill: 300,
} as const;

export const RANK_COLORS: Record<string, string> = {
  E: '#7A8BA8',
  D: '#4FC3F7',
  C: '#00E5FF',
  B: '#2979FF',
  A: '#B388FF',
  S: '#FFD54F',
};
