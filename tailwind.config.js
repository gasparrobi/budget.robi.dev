/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/pages/**/*.{js,ts,jsx,tsx}', './src/components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      borderRadius: { panel: '28px', screen: '44px' },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fade: { from: { opacity: 0 } },
        reveal: { from: { opacity: 0, transform: 'translateY(-4px)' } },
      },
      animation: {
        fade: 'fade 150ms ease-out',
        reveal: 'reveal 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
      colors: {
        ink: '#08080c',
        muted: '#4f545d',
        // For large text and the "Ft" after a large amount only.
        soft: '#747982',
        line: { DEFAULT: 'rgb(8 8 12 / 0.1)', strong: 'rgb(8 8 12 / 0.3)' },
        track: 'rgb(8 8 12 / 0.09)',
        indigo: '#635bdd',
        ok: '#0b5f3c',
        warn: '#704a00',
        danger: { DEFAULT: '#a3224a', dark: '#7d1636' },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
