import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: "#09090B",
          800: "#18181B",
          700: "#27272A",
          600: "#3F3F46",
        },
        bone: {
          DEFAULT: "#F4F1EC",
          100: "#FAF8F5",
          200: "#EDE9E2",
        },
        emerald: {
          deep: "#1B4D3E",
          clinical: "#2E6F5E",
        },
        navy: {
          deep: "#1E3A5F",
          ceil: "#3B6998",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        widest2: "0.2em",
        widest3: "0.3em",
      },
      opacity: {
        8: "0.08",
        12: "0.12",
        15: "0.15",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
        97: "0.97",
      },
      transitionDuration: {
        700: "700ms",
        800: "800ms",
      },
    },
  },
  plugins: [],
};

export default config;
