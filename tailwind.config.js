/** @type {import('tailwindcss').Config} */
/**
 * BinGo! Eco-Professional Design System
 * Source of truth: desainuiuxapp.md (Material 3 tokens)
 */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // —— Exact tokens from desainuiuxapp.md ——
        primary: {
          DEFAULT: '#001f11',
          container: '#0a3622',
          fixed: '#bfedcf',
          'fixed-dim': '#a4d1b4',
          on: '#ffffff',
          'on-container': '#75a085',
          'on-fixed': '#002112',
          'on-fixed-variant': '#264f39',
        },
        secondary: {
          DEFAULT: '#006d37',
          container: '#6bfe9c',
          fixed: '#6bfe9c',
          'fixed-dim': '#4ae183',
          on: '#ffffff',
          'on-container': '#00743a',
          'on-fixed': '#00210c',
          'on-fixed-variant': '#005228',
          // legacy scale kept for gradual migration
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        },
        mint: {
          DEFAULT: '#2ECC71',
          accent: '#2ECC71',
          bright: '#6bfe9c',
          glow: 'rgba(46, 204, 113, 0.4)',
          subtle: 'rgba(46, 204, 113, 0.15)',
        },
        surface: {
          DEFAULT: '#f8f9fa',
          bright: '#f8f9fa',
          dim: '#d9dadb',
          variant: '#e1e3e4',
          container: '#edeeef',
          'container-low': '#f3f4f5',
          'container-high': '#e7e8e9',
          'container-highest': '#e1e3e4',
          'container-lowest': '#ffffff',
        },
        background: '#f8f9fa',
        'on-surface': '#191c1d',
        'on-surface-variant': '#414943',
        'on-background': '#191c1d',
        outline: {
          DEFAULT: '#717972',
          variant: '#c1c8c1',
        },
        obsidian: '#111111',
        tertiary: {
          DEFAULT: '#1a1a1a',
          container: '#2f2f2f',
        },
        // Forest aliases → primary-container family (dark glass panels)
        forest: {
          bg: '#001f11',
          surface: '#0a3622',
          card: 'rgba(10, 54, 34, 0.92)',
          border: 'rgba(117, 160, 133, 0.35)',
        },
        danger: '#ba1a1a',
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
        },
        warning: '#F59E0B',
        success: '#2ECC71',
      },
      borderRadius: {
        DEFAULT: '2px',
        lg: '4px',
        xl: '8px',
        '2xl': '16px',
        '3xl': '24px',
        full: '12px',
      },
      spacing: {
        base: '8px',
        'stack-sm': '12px',
        'stack-md': '24px',
        'stack-lg': '48px',
        gutter: '24px',
        'margin-mobile': '20px',
      },
      fontSize: {
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500' }],
        'label-bold': [
          '14px',
          { lineHeight: '20px', letterSpacing: '0.05em', fontWeight: '600' },
        ],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'headline-sm': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'headline-md': [
          '32px',
          { lineHeight: '40px', letterSpacing: '-0.01em', fontWeight: '600' },
        ],
        'display-lg-mobile': [
          '36px',
          { lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: '700' },
        ],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'mint-glow': '0 0 10px rgba(46, 204, 113, 0.4)',
        'mint-ring': '0 0 0 2px #2ECC71',
      },
    },
  },
  plugins: [],
};
