/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/pages/**/*.{js,ts,jsx,tsx}', './src/components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Encode Sans"', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        reveal: { from: { opacity: 0, transform: 'translateY(-4px)' } },
      },
      animation: {
        reveal: 'reveal 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
      colors: {
        ink: '#0a0b0f',
        muted: '#5b6573',
        line: { DEFAULT: '#e4e8ee', strong: '#848e9c' },
        track: '#e4e8ee',
        ground: '#f5f7fa',
        action: { DEFAULT: '#0857b7', dark: '#06458f' },
        route: { green: '#08984a', blue: '#0067c8', red: '#e8262c', yellow: '#f8c808' },
        ok: '#0b7038',
        warn: '#8f5200',
        danger: { DEFAULT: '#b3161b', dark: '#8c0f13' },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
