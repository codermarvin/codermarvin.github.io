/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,css}', './sorrento/gallery/**/*.{html,js,jsx,css}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FFC71E',
          hover: '#EAB308',
          deep: '#D99B00',
          text: '#A16207',
          soft: '#FFFBEB',
        },
        surface: {
          base: '#FFFFFF',
          muted: '#F7F8FA',
          dark: '#0B0F19',
          'dark-muted': '#111827',
          'dark-card': '#151C2C',
        },
        ink: {
          primary: '#111827',
          secondary: '#374151',
          muted: '#6B7280',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      boxShadow: {
        glow: '0 0 40px rgba(255, 199, 30, 0.25)',
        card: '0 4px 24px -4px rgba(17, 24, 39, 0.06), 0 1px 3px rgba(17, 24, 39, 0.04)',
        'card-hover': '0 16px 36px -8px rgba(17, 24, 39, 0.12), 0 4px 12px rgba(255, 199, 30, 0.14)',
        float: '0 18px 40px -10px rgba(17, 24, 39, 0.14)',
      },
    },
  },
  plugins: [],
};
