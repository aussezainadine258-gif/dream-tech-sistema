import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        azul: {
          principal: '#1D4ED8',
          escuro: '#1E3A8A',
          claro: '#DBEAFE',
          medio: '#3B82F6',
          fundo: '#EFF6FF',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Segoe UI',
          'system-ui',
          '-apple-system',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -16px rgba(30, 58, 138, 0.22)',
        suave: '0 1px 3px rgba(15, 23, 42, 0.06)',
        elevar: '0 20px 45px -20px rgba(30, 58, 138, 0.35)',
      },
      keyframes: {
        aparecer: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        aparecer: 'aparecer 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
