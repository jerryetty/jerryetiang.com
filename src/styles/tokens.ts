export const designTokens = {
  color: {
    canvas: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceSubtle: '#F1F5F9',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    accent: '#1D4ED8',
    accentHover: '#1E40AF',
    accentSoft: '#EFF6FF',
    success: '#15803D',
    warning: '#B45309',
    danger: '#B91C1C',
  },
  typography: {
    display: '"Cormorant Garamond", Georgia, serif',
    sans: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
    scale: {
      hero: 'clamp(2.25rem, 4.2vw, 3.75rem)',
      h2: 'clamp(1.5rem, 2.5vw, 2.25rem)',
      h3: '1.25rem',
      body: '1rem',
      meta: '0.8125rem',
    },
  },
  spacing: {
    containerMax: '1200px',
    sectionGap: '5rem',
    cardPadding: '1.5rem',
    sidebarWidth: '260px',
  },
  radii: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
  },
  shadows: {
    subtle: '0 1px 2px 0 rgb(15 23 42 / 0.04)',
    elevated: '0 10px 30px -10px rgb(15 23 42 / 0.12)',
  },
  motion: {
    durationFast: '150ms',
    durationBase: '200ms',
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
} as const;

export type DesignTokens = typeof designTokens;
