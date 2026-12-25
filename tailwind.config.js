/**
 * The look: a wooden board on green baize, cream lettering, brass for the one thing to press.
 *
 * Tailwind's own colour names are kept so every view follows from here, but there are only four hues:
 *   slate              the baize (page, panels, lines) up to cream text
 *   amber / brass      the action, and what is waiting for you
 *   emerald / green    right, won, solved
 *   rose / red         wrong, lost
 * The other names (sky, indigo, violet, teal...) carry no meaning in this app and fall back to the baize.
 */
const baize = {
  50: '#fbfaf3',
  100: '#f4f1e4',
  200: '#e3e6d8',
  300: '#c4d0c2',
  400: '#9db3a5',
  500: '#7c9789',
  600: '#476b5b',
  700: '#2c4f41',
  800: '#1f3f33',
  900: '#173128',
  950: '#10251e',
};
const brass = {
  50: '#fff8e6',
  100: '#ffedbf',
  200: '#ffdf93',
  300: '#ffcf66',
  400: '#f7b93e',
  500: '#e0a029',
  600: '#b97f18',
  700: '#8a5e14',
  800: '#5e4214',
  900: '#463313',
  950: '#33280f',
};
const right = {
  50: '#f3fbe9',
  100: '#e2f6cd',
  200: '#cbeda9',
  300: '#b0e084',
  400: '#95d164',
  500: '#77b846',
  600: '#5a9632',
  700: '#457528',
  800: '#365a24',
  900: '#29481f',
  950: '#1d3a1c',
};
const wrong = {
  50: '#fff1ec',
  100: '#ffddd3',
  200: '#ffc3b3',
  300: '#ffa48e',
  400: '#ff8568',
  500: '#e8654a',
  600: '#c94c34',
  700: '#a03a28',
  800: '#742c21',
  900: '#54241d',
  950: '#3d211a',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: baize,
        sky: baize,
        blue: baize,
        indigo: baize,
        violet: baize,
        purple: baize,
        teal: baize,
        cyan: baize,
        amber: brass,
        yellow: brass,
        brass,
        emerald: right,
        green: right,
        rose: wrong,
        red: wrong,
        ink: '#1c1605',
      },
      fontFamily: {
        sans: ['"Archivo Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        // Moves are set in the text face, with figures of one width (see .font-mono in index.css)
        mono: ['"Archivo Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: { lg: '8px', xl: '10px', '2xl': '12px' },
      boxShadow: {
        sm: 'none',
        DEFAULT: 'none',
        md: 'none',
        lg: 'none',
        xl: '0 10px 30px -18px rgba(0,0,0,.6)',
        '2xl': '0 22px 50px -24px rgba(0,0,0,.75)',
      },
    },
  },
  plugins: [],
};
