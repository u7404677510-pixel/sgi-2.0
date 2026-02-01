import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // JARVIS Color Palette
        jarvis: {
          bg: '#050505',
          'bg-light': '#0a0a0a',
          cyan: '#00FFFF',
          'cyan-dim': 'rgba(0, 255, 255, 0.3)',
          'cyan-dark': '#008B8B',
          orange: '#FF6B00',
          red: '#FF0040',
          green: '#00FF88',
          purple: '#8B5CF6',
        },
        glass: {
          bg: 'rgba(0, 255, 255, 0.05)',
          border: 'rgba(0, 255, 255, 0.2)',
          'border-light': 'rgba(0, 255, 255, 0.1)',
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
        display: ['Orbitron', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif'],
      },
      boxShadow: {
        'jarvis': '0 0 20px rgba(0, 255, 255, 0.5)',
        'jarvis-sm': '0 0 10px rgba(0, 255, 255, 0.3)',
        'jarvis-lg': '0 0 40px rgba(0, 255, 255, 0.6)',
        'jarvis-inner': 'inset 0 0 20px rgba(0, 255, 255, 0.2)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'spin-slow-reverse': 'spin 25s linear infinite reverse',
        'spin-slower': 'spin 30s linear infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan-line': 'scan-line 3s linear infinite',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.5s ease-out forwards',
        'scale-in': 'scale-in 0.3s ease-out forwards',
        'ring-expand': 'ring-expand 1s ease-out forwards',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.7', filter: 'brightness(1.2)' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'ring-expand': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      backdropBlur: {
        'glass': '10px',
      },
      borderRadius: {
        'hex': '12px',
      },
    },
  },
  plugins: [],
};
export default config;
