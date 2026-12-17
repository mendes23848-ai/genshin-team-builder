/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        teyvat: {
          bg: '#0b0f19',
          surface: '#121828',
          card: '#182034',
          elevated: '#1f2942',
          border: '#2a3654',
          gold: '#d3bc8e',
          'gold-bright': '#f0d79c',
          text: '#eceff5',
          muted: '#94a3b8',
        },
        elemento: {
          Pyro: '#ef7938',
          Hydro: '#4cc2f1',
          Anemo: '#74c2a8',
          Electro: '#af8ec1',
          Dendro: '#a5c83b',
          Cryo: '#9fd6e3',
          Geo: '#fab632',
        },
      },
    },
  },
  plugins: [],
};
