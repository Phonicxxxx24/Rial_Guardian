/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        rialo: {
          bg: '#010101',
          card: '#010101',
          accent: '#A9DDD3',
          danger: '#E8E3D5',
          gold: '#A9DDD3'
        }
      },
      boxShadow: {
        glow: '0 0 0 2px rgba(169, 221, 211, 0.45), 0 0 28px rgba(169, 221, 211, 0.22)'
      },
      keyframes: {
        pulseRing: {
          '0%': { boxShadow: '0 0 0 0 rgba(169,221,211,0.65)' },
          '70%': { boxShadow: '0 0 0 10px rgba(169,221,211,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(169,221,211,0)' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        pulseRing: 'pulseRing 1.5s infinite',
        slideUp: 'slideUp 500ms ease-out both'
      }
    }
  },
  plugins: []
};
