import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#1e3a8a",
          600: "#1e3580",
          700: "#1a2d6b",
          800: "#152356",
          900: "#0f1a40",
          950: "#0a1128",
        },
        accent: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#d4940a",
          600: "#b57d09",
          700: "#926508",
          800: "#784f06",
          900: "#5e3d05",
        },
        chat: {
          user: "#1e3a8a",
          assistant: "#f1f5f9",
          bg: "#ffffff",
          input: "#f8fafc",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
