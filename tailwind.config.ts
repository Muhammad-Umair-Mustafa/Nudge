import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        primary: '#7C3AED',        // violet-700
        'primary-light': '#EDE9FE',
        'primary-dark': '#5B21B6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.10)',
        modal: '0 20px 60px rgba(0,0,0,0.15)',
        sidebar: '1px 0 0 #F1F5F9',
      },
      animation: {
        'slide-in-right': 'slideInRight 0.28s cubic-bezier(0.34,1.56,0.64,1)',
        'scale-in': 'scaleIn 0.18s cubic-bezier(0.34,1.56,0.64,1)',
        'fade-in': 'fadeIn 0.15s ease-out',
        'pop-in': 'popIn 0.15s cubic-bezier(0.34,1.56,0.64,1)',
      },
      keyframes: {
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        popIn: {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
