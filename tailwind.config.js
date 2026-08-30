/** @type {import('tailwindcss').Config} */
module.exports = {
  daisyui: {
    themes: [
      {
        dakiy: {
          primary: '#c7510c',
          secondary: '#123b62',
          accent: '#0e5a87',
          neutral: '#112b49',
          'base-100': '#faf8f2',
          'base-200': '#f2efe7',
          'base-300': '#d7dee7',
          'base-content': '#162944',
          info: '#0e5a87',
          success: '#16704a',
          warning: '#a85d00',
          error: '#b42318',
        },
      },
      {
        'dakiy-dark': {
          primary: '#ff6a13',
          secondary: '#4fc3e0',
          accent: '#4fc3e0',
          neutral: '#161e2e',
          'base-100': '#0e1420',
          'base-200': '#161e2e',
          'base-300': '#2a3648',
          'base-content': '#edeae3',
          info: '#4fc3e0',
          success: '#4fc3a0',
          warning: '#ffb454',
          error: '#f87171',
        },
      },
    ],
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
        canvas: 'rgb(var(--color-canvas) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        panel: 'rgb(var(--color-panel) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        concrete: 'rgb(var(--color-concrete) / <alpha-value>)',
        steel: 'rgb(var(--color-steel) / <alpha-value>)',
        safety: 'rgb(var(--color-safety) / <alpha-value>)',
        chalk: 'rgb(var(--color-chalk) / <alpha-value>)',
      },
    },
    fontFamily: {
      Raleway: ['var(--font-roboto)', 'Arial', 'sans-serif'],
      Roboto: ['var(--font-roboto)', 'Arial', 'sans-serif'],
      Jakarta: ['var(--font-jakarta)', 'Arial', 'sans-serif'],
      Fascinate: ['var(--font-jakarta)', 'Arial', 'sans-serif'],
      Poppins: ['var(--font-jakarta)', 'Arial', 'sans-serif'],
      Shoulders: ['var(--font-jakarta)', 'Arial', 'sans-serif'],
      Plex: ['var(--font-roboto)', 'Arial', 'sans-serif'],
      Mono: ['var(--font-roboto)', 'Arial', 'sans-serif'],
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('daisyui'),
  ],
}
