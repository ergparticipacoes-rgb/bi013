import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx,js,jsx}",
    "./components/**/*.{ts,tsx,js,jsx}",
    "./lib/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "pulse-soft": {
          "0%": { boxShadow: "0 0 0 0 rgba(232, 201, 106, 0.4)" },
          "70%": { boxShadow: "0 0 0 8px rgba(232, 201, 106, 0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(232, 201, 106, 0)" },
        },
      },
      animation: {
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        playfair: ["var(--font-playfair)", "Georgia", "serif"],
      },
      colors: {
        primary: {
          DEFAULT: '#0D3B66',
          100: '#E5EEF6',
          500: '#0D3B66',
          600: '#0A2F4F',
          700: '#072338',
          800: '#041821',
          900: '#020C11',
          950: '#0B1A2A',
        },
        accent: {
          DEFAULT: '#C9A76A',
          300: '#E0C99A',
          400: '#D8B77F',
          500: '#C9A76A',
          600: '#B8955A',
        },
        neutral013bg: '#F7F9F9',
        neutral013dark: '#0B1A2A',
        neutral013text: '#45525C',
        neutral013soft: '#EAF0F4',
        neutral013strong: '#45525C',
      },
    },
  },
} satisfies Config;
