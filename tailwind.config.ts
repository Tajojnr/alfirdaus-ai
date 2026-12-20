import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: "#090A0B",
          900: "#111214",
          850: "#191B1E",
          800: "#222428",
          700: "#303338",
          600: "#555A61",
        },
        emerald: {
          950: "#241C09",
          900: "#4A390F",
          800: "#795A18",
          700: "#A47A20",
          600: "#C69632",
          500: "#E1B84A",
          400: "#F0C95D",
          300: "#F7DE91",
        }
      },
      fontFamily: {
        arabic: ["'Geeza Pro'", "'Noto Sans Arabic'", "'Segoe UI'", "Tahoma", "Arial", "sans-serif"],
        sans: ["var(--font-geist-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        'glow-emerald': "0 0 30px -5px rgba(16, 185, 129, 0.2)",
        'glow-subtle': "0 0 50px -10px rgba(16, 185, 129, 0.08)",
        'card-depth': "0 10px 30px -5px rgba(0, 0, 0, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;