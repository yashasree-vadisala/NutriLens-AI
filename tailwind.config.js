/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // The design-system page builds colour class names dynamically, so keep them.
  safelist: [{ pattern: /^bg-(brand|sand)-(50|100|200|300|400|500|600|700|800|900)$/ }],
  theme: {
    extend: {
      colors: {
        // Brand greens. Use 800 for primary actions, 50-100 for soft highlights.
        brand: {
          50: '#f0f8f2',
          100: '#dcf0e1',
          200: '#bbe1c6',
          300: '#8cca9f',
          400: '#58ad74',
          500: '#369058',
          600: '#267445',
          700: '#205d39',
          800: '#1d4a2f',
          900: '#143321',
        },
        // Warm soft neutrals for backgrounds, borders and text.
        sand: {
          50: '#fafaf7',
          100: '#f4f5f0',
          200: '#e8eae1',
          300: '#d5d8cb',
          400: '#a9ae9d',
          500: '#7c8272',
          600: '#5c6254',
          700: '#42473b',
          800: '#2b2f27',
          900: '#171a14',
        },
        // Status colours, kept muted on purpose.
        warn: { 50: '#fff8eb', 500: '#c98a12', 700: '#8a5a06' },
        danger: { 50: '#fdf0ef', 500: '#c4443a', 700: '#8f2a22' },
        info: { 50: '#eef5fb', 500: '#3b7ab8', 700: '#265683' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(23,26,20,0.04), 0 4px 16px rgba(23,26,20,0.05)',
        lift: '0 2px 4px rgba(23,26,20,0.05), 0 12px 32px rgba(23,26,20,0.09)',
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
}
