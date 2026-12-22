import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Night sky
        primary: {
          50: "#eef3fa",
          100: "#d8e3f3",
          200: "#b3c8e6",
          300: "#86a6d3",
          400: "#5480ba",
          500: "#234a80",
          600: "#1c3c6a",
          700: "#162f54",
          800: "#11233f",
          900: "#0c182c",
          950: "#070e1b",
        },
        // Sunrise
        accent: {
          50: "#fff2ec",
          100: "#ffe0d3",
          200: "#ffc2a9",
          300: "#ff9d78",
          400: "#ff7f52",
          500: "#f9653a",
          600: "#cf4520",
          700: "#a93416",
          800: "#7d2a15",
          900: "#5a2012",
        },
        cabin: "#e8ebef",
        surface: "#ffffff",
        line: "#d3d9e0",
        ink: "#0e1624",
        muted: "#56606f",
      },
      fontFamily: {
        sans: ["Onest Variable", "system-ui", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "sans-serif"],
        mono: ["Martian Mono Variable", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
