export const clubColors = {
  primary: {
    DEFAULT: '#1a1a2e',
    light: '#252542',
    dark: '#0f0f1a',
    foreground: '#ffffff',
  },
  secondary: {
    DEFAULT: '#e94560',
    light: '#f0627a',
    dark: '#c4374e',
    foreground: '#ffffff',
  },
  accent: {
    DEFAULT: '#f0a500',
    light: '#ffb81a',
    dark: '#cc8400',
    foreground: '#1a1a2e',
  },
  success: {
    DEFAULT: '#10b981',
    light: '#34d399',
    dark: '#059669',
    foreground: '#ffffff',
  },
  warning: {
    DEFAULT: '#f59e0b',
    light: '#fbbf24',
    dark: '#d97706',
    foreground: '#1a1a2e',
  },
  error: {
    DEFAULT: '#ef4444',
    light: '#f87171',
    dark: '#dc2626',
    foreground: '#ffffff',
  },
  background: {
    DEFAULT: '#0b0f19',
    secondary: '#111827',
    tertiary: '#1f2937',
  },
  text: {
    primary: '#ffffff',
    secondary: '#d1d5db',
    muted: '#9ca3af',
    inverse: '#1a1a2e',
  },
  border: {
    DEFAULT: '#374151',
    light: '#4b5563',
    dark: '#1f2937',
  },
} as const

export type ClubColorKey = keyof typeof clubColors
export type ClubColorShade = keyof typeof clubColors.primary

export function getClubColors() {
  if (typeof window === 'undefined') return clubColors

  const root = document.documentElement
  return {
    primary: {
      DEFAULT: root.style.getPropertyValue('--color-primary') || clubColors.primary.DEFAULT,
      light: root.style.getPropertyValue('--color-primary-light') || clubColors.primary.light,
      dark: root.style.getPropertyValue('--color-primary-dark') || clubColors.primary.dark,
      foreground: root.style.getPropertyValue('--color-primary-foreground') || clubColors.primary.foreground,
    },
    secondary: {
      DEFAULT: root.style.getPropertyValue('--color-secondary') || clubColors.secondary.DEFAULT,
      light: root.style.getPropertyValue('--color-secondary-light') || clubColors.secondary.light,
      dark: root.style.getPropertyValue('--color-secondary-dark') || clubColors.secondary.dark,
      foreground: root.style.getPropertyValue('--color-secondary-foreground') || clubColors.secondary.foreground,
    },
    accent: {
      DEFAULT: root.style.getPropertyValue('--color-accent') || clubColors.accent.DEFAULT,
      light: root.style.getPropertyValue('--color-accent-light') || clubColors.accent.light,
      dark: root.style.getPropertyValue('--color-accent-dark') || clubColors.accent.dark,
      foreground: root.style.getPropertyValue('--color-accent-foreground') || clubColors.accent.foreground,
    },
  }
}

export function applyClubColors(colors: Partial<typeof clubColors>) {
  if (typeof window === 'undefined') return

  const root = document.documentElement

  Object.entries(colors).forEach(([key, value]) => {
    if (typeof value === 'object' && value !== null) {
      Object.entries(value).forEach(([shade, hex]) => {
        root.style.setProperty(`--color-${key}-${shade}`, hex)
      })
    } else {
      root.style.setProperty(`--color-${key}`, value as string)
    }
  })
}

export const clubTypography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
    '6xl': '3.75rem',
    '7xl': '4.5rem',
    '8xl': '6rem',
    '9xl': '8rem',
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  lineHeight: {
    tight: 1.1,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
} as const

export const clubSpacing = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  32: '8rem',
} as const

export const clubBorderRadius = {
  none: '0',
  sm: '0.25rem',
  DEFAULT: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
  '2xl': '2rem',
  full: '9999px',
} as const

export const clubShadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  glow: '0 0 20px rgb(233 69 96 / 0.3)',
  'glow-accent': '0 0 20px rgb(240 165 0 / 0.3)',
} as const

export const clubTransitions = {
  fast: '150ms ease',
  DEFAULT: '200ms ease',
  slow: '300ms ease',
  slower: '500ms ease',
} as const

export const clubZIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  toast: 1700,
} as const

export const clubBreakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const

export const clubContainer = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1400px',
  full: '100%',
} as const