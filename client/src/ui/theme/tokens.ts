/**
 * Design System Tokens for Midnight-ID Project
 * Midnight Network Style
 */

export const colors = {
  // Backgrounds
  background: {
    primary: '#000000',
    secondary: '#0A0A0A',
    tertiary: '#111111',
    card: '#1A1A1A',
    cardHover: '#1F1F1F',
    input: '#0A0A0A',
    modal: '#1A1A1A',
  },
  
  // Accents
  accent: {
    blue: {
      primary: '#0066FF',
      light: '#3388FF',
      dark: '#0044CC',
      hover: '#0052CC',
    },
    yellow: {
      primary: '#FFD700',
      light: '#FFED4E',
      dark: '#FFC700',
      background: '#2A2400',
    },
  },
  
  // Semantic Colors
  semantic: {
    success: '#00FF88',
    successDark: '#10B981',
    successBg: '#0A1A0A',
    error: '#FF3366',
    errorDark: '#EF4444',
    errorBg: '#1A0000',
    warning: '#FFD700',
    warningBg: '#2A2400',
    info: '#0066FF',
    infoBg: '#0A0A1A',
  },
  
  // Text
  text: {
    primary: '#FFFFFF',
    secondary: '#A0A0A0',
    muted: '#666666',
    disabled: '#404040',
    placeholder: '#666666',
  },
  
  // Borders
  border: {
    primary: '#2A2A2A',
    secondary: '#1A1A1A',
    hover: '#3A3A3A',
    focus: '#0066FF',
    dashed: '#2A2A2A',
  },
} as const;

export const typography = {
  fontFamily: {
    primary: '"Inter", "Space Grotesk", "Outfit", sans-serif',
    mono: '"Fira Code", "JetBrains Mono", monospace',
  },
  
  fontSize: {
    hero: '64px',
    heroMobile: '48px',
    h1: '48px',
    h2: '40px',
    h3: '32px',
    h4: '28px',
    h5: '24px',
    h6: '20px',
    body: '16px',
    small: '14px',
    micro: '12px',
    label: '12px',
  },
  
  fontWeight: {
    thin: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  
  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.02em',
    wider: '0.05em',
    label: '0.1em',
  },
} as const;

export const spacing = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
  24: '96px',
  32: '128px',
} as const;

export const borderRadius = {
  none: '0',
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  '2xl': '16px',
  full: '9999px',
} as const;

export const boxShadow = {
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.3)',
  md: '0 4px 12px rgba(0, 0, 0, 0.3)',
  lg: '0 8px 24px rgba(0, 0, 0, 0.4)',
  xl: '0 20px 60px rgba(0, 0, 0, 0.5)',
  glow: '0 0 20px rgba(0, 102, 255, 0.3)',
  glowGreen: '0 0 20px rgba(0, 255, 136, 0.3)',
  glowYellow: '0 0 20px rgba(255, 215, 0, 0.3)',
} as const;

export const transitions = {
  fast: '150ms ease-in-out',
  normal: '200ms ease-in-out',
  slow: '300ms ease-in-out',
  verySlow: '500ms ease-in-out',
} as const;

export const breakpoints = {
  mobile: '320px',
  tablet: '768px',
  desktop: '1280px',
  wide: '1920px',
} as const;

export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const;

export const animations = {
  duration: {
    fast: 150,
    normal: 200,
    slow: 300,
    verySlow: 500,
  },
  
  easing: {
    easeInOut: [0.4, 0, 0.2, 1],
    easeOut: [0, 0, 0.2, 1],
    easeIn: [0.4, 0, 1, 1],
    spring: [0.68, -0.55, 0.265, 1.55],
  },
} as const;

export const layout = {
  maxWidth: {
    container: '1280px',
    card: '600px',
    modal: '600px',
    input: '400px',
  },
  
  height: {
    navbar: '80px',
    input: '48px',
    inputLarge: '56px',
    button: '48px',
    buttonSmall: '36px',
  },
  
  minTouchTarget: '44px',
} as const;

// Type exports
export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof spacing;
export type Theme = {
  colors: Colors;
  typography: Typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  boxShadow: typeof boxShadow;
  transitions: typeof transitions;
  breakpoints: typeof breakpoints;
  zIndex: typeof zIndex;
  animations: typeof animations;
  layout: typeof layout;
};

export const theme: Theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  boxShadow,
  transitions,
  breakpoints,
  zIndex,
  animations,
  layout,
};

export default theme;
