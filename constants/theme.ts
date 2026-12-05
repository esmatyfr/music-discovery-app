// burası uygulamanın genel renklerini, boşluklarını ve köşe yarıçaplarını tanımlamak için kullanılan bir tema dosyasıdır. Bu sabitler, uygulamanın farklı bileşenlerinde tutarlı bir görünüm ve his sağlamak için kullanılabilir.

export const COLORS = {
  background: '#0A0A0B',
  surface: '#15151A',
  primary: '#F2B02E',
  text: '#F4F2EE',
  textSecondary: '#9E9EA7',
  border: '#27272A',
  error: '#EF4444',
  secondary: '#26262E',
  favorite: '#FF4D67', // favori kalbinin rengi
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const RADIUS = {
  sm: 10,
  md: 11,
  lg: 14,
  xl: 16,
  full: 20,
} as const;

export type Colors = typeof COLORS;
export type Spacing = typeof SPACING;
export type Radius = typeof RADIUS;