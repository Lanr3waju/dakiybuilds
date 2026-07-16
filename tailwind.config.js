/** @type {import('tailwindcss').Config} */
module.exports = {
  daisyui: {
    themes: [
      'dark',
      'cupcake',
      'bumblebee',
      'corporate',
      'retro',
      'cyberpunk',
      'valentine',
      'pastel',
      'dracula',
      'cmyk',
      'acid',
      'lemonade',
      'coffee',
      'dim',
      'nord',
    ],
    dark: 'retro',
    base: 'true',
  },

  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      colors: {
        // Brand tokens for the marketing site (kept separate from the
        // daisyUI theme system, which still drives the logged-in app).
        ink: '#0E1420',
        panel: '#161E2E',
        line: '#2A3648',
        concrete: '#EDEAE3',
        steel: '#5B6B7F',
        safety: '#FF6A13',
        chalk: '#4FC3E0',
      },
    },
    fontFamily: {
      Raleway: 'var(--font-raleway)',
      Roboto: 'var(--font-roboto)',
      Fascinate: 'var(--font-fascinate)',
      Poppins: 'var(--font-poppins)',
      Shoulders: 'var(--font-shoulders)',
      Plex: 'var(--font-plex)',
      Mono: 'var(--font-mono-plex)',
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('daisyui'),
  ],
}
