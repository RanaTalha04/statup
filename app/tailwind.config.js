/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        void: '#050811',
        panel: 'rgba(10,20,40,0.85)',
        cyan: { DEFAULT: '#00E5FF', dim: 'rgba(0,229,255,0.4)' },
        azure: '#2979FF',
        ink: '#E6F7FF',
        muted: '#7A8BA8',
        blood: { DEFAULT: '#FF1744', void: '#120406' },
      },
      fontFamily: {
        display: ['Orbitron_700Bold'],
        displayMed: ['Orbitron_500Medium'],
        body: ['Rajdhani_500Medium'],
        bodyBold: ['Rajdhani_700Bold'],
      },
    },
  },
  plugins: [],
};
