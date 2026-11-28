/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ivory: {
          main: "#F6F3E9",
          secondary: "#F0EBDD",
          card: "#FFFFFF",
          cardAlt: "#EAE6D9",
          elevated: "#FFFEFA",
        },
        plum: {
          deep: "#302064",
          secondary: "#49377D",
          muted: "#786A9F",
          soft: "#EFEBF7",
        },
        gold: {
          DEFAULT: "#FFC43D",
          dark: "#E5A923",
          soft: "#FFF0C2",
        },
        warm: {
          border: "#D8C7A5",
          subtle: "#E8E0D0",
          divider: "#EAE4D8",
        },
        ink: {
          primary: "#27252B",
          secondary: "#68636A",
          muted: "#96908A",
        },
        status: {
          success: "#718A69",
          warning: "#D49A35",
          error: "#C86D69",
          info: "#6989A7",
        },
      },
      fontFamily: {
        heading: [
          '"Nunito"',
          '"Nunito Sans"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Gujarati"',
          '"Noto Sans Kannada"',
          '"Noto Sans Tamil"',
          '"Noto Sans Telugu"',
          '"Noto Sans Bengali"',
          "system-ui",
          "sans-serif",
        ],
        sans: [
          '"Nunito Sans"',
          '"Nunito"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Gujarati"',
          '"Noto Sans Kannada"',
          '"Noto Sans Tamil"',
          '"Noto Sans Telugu"',
          '"Noto Sans Bengali"',
          "system-ui",
          "sans-serif",
        ],
        mono: ['"JetBrains Mono"', '"Fira Code"', "monospace"],
      },
    },
  },
  plugins: [],
};
