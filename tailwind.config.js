/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Crimson-noir neutral scale (warm-dark)
        ink: {
          50: '#FAF7F7',
          100: '#EFEBEB',
          200: '#D9D0D0',
          400: '#8A7E7E',
          600: '#494040',
          800: '#1C1414',
          900: '#0E0808',
        },
        // Brand red — bold, appetite-driving crimson
        accent: {
          DEFAULT: '#DC2626',
          dark: '#991B1B',
          deep: '#450A0A',
        },
        // Gold accent matching JRAF logo tones — used sparingly
        gold: {
          DEFAULT: '#F4B942',
          dark: '#D49628',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,8,8,0.04), 0 8px 24px -8px rgba(15,8,8,0.10)',
        'card-hover':
          '0 2px 4px rgba(15,8,8,0.06), 0 24px 48px -12px rgba(15,8,8,0.20)',
        pop: '0 16px 32px -8px rgba(220, 38, 38, 0.45)',
        gold: '0 12px 32px -8px rgba(244, 185, 66, 0.4)',
      },
      backgroundImage: {
        'noir-radial':
          'radial-gradient(ellipse at top, #2A1414 0%, #0E0808 60%)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        bump: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.06)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: 0.6 },
          '100%': { transform: 'scale(1.4)', opacity: 0 },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        bump: 'bump 0.25s ease-out',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
};
