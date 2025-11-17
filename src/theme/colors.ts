export const palette = {
  primary: '#2563EB',
  primaryDark: '#1E3A8A',
  accent: '#22D3EE',
  background: '#0F172A',
  surface: '#111827',
  surfaceAlt: '#1F2937',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  danger: '#F87171',
  success: '#34D399',
};

export type PaletteKey = keyof typeof palette;

export const colors = {
  background: palette.background,
  surface: palette.surface,
  surfaceAlt: palette.surfaceAlt,
  onSurface: palette.textPrimary,
  onSurfaceSecondary: palette.textSecondary,
  primary: palette.primary,
  primaryDark: palette.primaryDark,
  onPrimary: palette.textPrimary,
  accent: palette.accent,
  danger: palette.danger,
  success: palette.success,
};

