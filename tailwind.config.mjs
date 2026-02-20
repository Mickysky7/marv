/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0B2A4A',
        secondary: '#0E8C8F',
        accent: '#F59E0B',
        bg: '#ffffff',
        bgAlt: '#f6f8fa',
        text: '#24323f',
        textLight: '#60707c',
        steel: '#95a5a6',
        concrete: '#bdc3c7',
        warning: '#f39c12',
        success: '#27ae60',
        border: '#dde3e8',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Inter', 'sans-serif'],
        technical: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        subtle: '0 6px 18px rgba(13, 23, 33, 0.08)',
        medium: '0 12px 28px rgba(13, 23, 33, 0.14)',
        strong: '0 22px 45px rgba(13, 23, 33, 0.2)',
      },
    },
  },
  plugins: [],
};
