/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F7F8FC',
        surface: '#FFFFFF',
        ink: '#0F1535',
        muted: '#5B6280',
        line: '#E5E7F0',
        brand: {
          DEFAULT: '#5B4BDB',
          hover: '#4A3BC4',
          tint: '#EEEBFF',
        },
        success: {
          DEFAULT: '#16A34A',
          tint: '#E8F7EE',
        },
        warning: {
          DEFAULT: '#D97706',
          tint: '#FEF3E2',
        },
        danger: {
          DEFAULT: '#DC2626',
          tint: '#FDECEC',
        },
        live: {
          DEFAULT: '#E11D48',
          tint: '#FFF1F2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        control: '10px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 21, 53, 0.06)',
        elevated: '0 8px 24px rgba(15, 21, 53, 0.08)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'modal-in': {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'bid-flash': {
          '0%': { backgroundColor: '#EEEBFF' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite linear',
        'slide-in': 'slide-in-right 180ms ease-out',
        'modal-in': 'modal-in 180ms ease-out',
        'bid-flash': 'bid-flash 1200ms ease-out',
      },
    },
  },
  plugins: [],
};
