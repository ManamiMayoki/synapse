/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#eef5f0',
          100: '#d8e9de',
          200: '#b7d4c2',
          300: '#88b99d',
          400: '#52B788', // Secondary emerald/sage
          500: '#40916C', // Secondary sage
          600: '#2D4A3E', // Primary botanical green
          700: '#1B4332', // Primary dark forest green
          800: '#153527',
          900: '#0f271d',
          950: '#081711',
        },
        botanical: {
          canvas: '#F6F8F7',
          surface: '#FFFFFF',
          border: '#E2E8E5',
          text: '#111827',
          muted: '#6B7280',
        },
        zinc: {
          850: '#1f1f23',
          925: '#111115',
          950: '#09090c',
          975: '#040406',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-forest': '0 10px 30px -10px rgba(27, 67, 50, 0.3)',
        'card': '0 1px 3px 0 rgba(17, 24, 39, 0.04), 0 1px 2px -1px rgba(17, 24, 39, 0.03)',
        'card-hover': '0 10px 25px -5px rgba(27, 67, 50, 0.08), 0 4px 10px -4px rgba(17, 24, 39, 0.04)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.12)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
      },
    },
  },
  plugins: [],
};
