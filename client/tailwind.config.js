/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: '#000000',
          secondary: '#0A0A0A',
          tertiary: '#111111',
          card: '#1A1A1A',
          'card-hover': '#1F1F1F',
          input: '#0A0A0A',
          modal: '#1A1A1A',
        },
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
          bg: '#2A2400',
        },
        success: {
          DEFAULT: '#00FF88',
          dark: '#10B981',
          bg: '#0A1A0A',
        },
        error: {
          DEFAULT: '#FF3366',
          dark: '#EF4444',
          bg: '#1A0000',
        },
        warning: {
          DEFAULT: '#FFD700',
          bg: '#2A2400',
        },
        info: {
          DEFAULT: '#0066FF',
          bg: '#0A0A1A',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#A0A0A0',
          muted: '#666666',
          disabled: '#404040',
        },
        border: {
          primary: '#2A2A2A',
          secondary: '#1A1A1A',
          hover: '#3A3A3A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Space Grotesk', 'Outfit', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      fontSize: {
        hero: ['64px', { lineHeight: '1.2' }],
        'hero-mobile': ['48px', { lineHeight: '1.2' }],
        h1: ['48px', { lineHeight: '1.2' }],
        h2: ['40px', { lineHeight: '1.2' }],
        h3: ['32px', { lineHeight: '1.3' }],
        h4: ['28px', { lineHeight: '1.3' }],
        h5: ['24px', { lineHeight: '1.4' }],
        h6: ['20px', { lineHeight: '1.4' }],
        body: ['16px', { lineHeight: '1.5' }],
        small: ['14px', { lineHeight: '1.5' }],
        micro: ['12px', { lineHeight: '1.5' }],
      },
      spacing: {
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
      },
      boxShadow: {
        card: '0 4px 12px rgba(0, 0, 0, 0.3)',
        'card-lg': '0 8px 24px rgba(0, 0, 0, 0.4)',
        modal: '0 20px 60px rgba(0, 0, 0, 0.5)',
        glow: '0 0 20px rgba(0, 102, 255, 0.3)',
        'glow-green': '0 0 20px rgba(0, 255, 136, 0.3)',
        'glow-yellow': '0 0 20px rgba(255, 215, 0, 0.3)',
      },
      transitionDuration: {
        fast: '150ms',
        normal: '200ms',
        slow: '300ms',
      },
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounce 2s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
        'fade-in': 'fadeIn 300ms ease-in-out',
        'slide-up': 'slideUp 300ms ease-out',
        'slide-in': 'slideIn 300ms ease-out',
        'scale-in': 'scaleIn 200ms ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      maxWidth: {
        container: '1280px',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
