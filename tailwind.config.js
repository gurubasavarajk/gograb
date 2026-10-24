/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#254336',
          50: '#F0F5F2',
          100: '#DDE8E1',
          200: '#BDD2C4',
          300: '#92B49D',
          400: '#649373',
          500: '#3D7351',
          600: '#254336', // Primary Brand
          700: '#1D362B',
          800: '#172A22',
          900: '#112019',
          950: '#09110D',
        },
        sage: {
          DEFAULT: '#6B8F71',
          50: '#F4F7F4',
          100: '#E4ECE4',
          200: '#CCDCCC',
          300: '#ADC4AE',
          400: '#8DAA8F',
          500: '#6B8F71', // Secondary Brand
          600: '#537459',
          700: '#415B45',
          800: '#324535',
          900: '#263428',
          tint: '#DDE5DE',
        },
        cream: {
          DEFAULT: '#E8E0CC',
          50: '#FAF8F2',
          100: '#F5F1E6',
          200: '#EDE4CE',
          300: '#E8E0CC', // Chip/Surface Accent
          400: '#D9CEB2',
          500: '#C7B794',
        },
        canvas: {
          DEFAULT: '#F4F1E8', // Page Background
          card: '#FAF8F2',    // Card Surface
          border: '#E2DCCB',  // 1px Border
        },
        coral: {
          DEFAULT: '#F78B83', // Wishlist heart & accents
          light: '#FDE4E2',
          dark: '#E05D53',
        },
        amber: {
          DEFAULT: '#D9A467', // Pending & warning
          light: '#F8EFE3',
          dark: '#B87E3E',
        },
        ink: {
          DEFAULT: '#1F2A24', // Primary Text
          muted: '#6B7A70',   // Secondary Muted Text
          light: '#9EABA2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      borderRadius: {
        'card': '16px',
        'button': '12px',
        'input': '12px',
        'pill': '9999px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'soft': '0 2px 12px rgba(37, 67, 54, 0.06)',
        'lift': '0 8px 24px rgba(37, 67, 54, 0.12)',
        'card': '0 2px 12px rgba(37, 67, 54, 0.06)',
        'card-hover': '0 8px 24px rgba(37, 67, 54, 0.12)',
      },
      transitionTimingFunction: {
        'out-smooth': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
