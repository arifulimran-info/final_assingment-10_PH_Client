import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pine: { 50: "#EEF5F1", 100: "#D6E7DE", 200: "#A9CDBB", 500: "#2F7A5E", 600: "#1F6149", 700: "#154A38", 800: "#0E3B2E", 900: "#092A20" },
        turmeric: { 100: "#FCEFCB", 300: "#F7CF6A", 500: "#F0A500", 600: "#C98700", 700: "#8F5F00" },
        chili: { 100: "#FBE3DE", 500: "#C23B22", 600: "#A32F19" },
        linen: "#F7F7F2",
        mist: "#E6EBE5",
        ink: "#16211C",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: { menu: "6px" },
    },
  },
  plugins: [],
};
export default config;
