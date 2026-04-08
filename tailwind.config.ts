import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Crimson Pro", "Georgia", "serif"],
        body: ["DM Sans", "system-ui", "sans-serif"],
        nepali: ["Noto Sans Devanagari", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        nepal: {
          red: "#C41025",
          blue: "#003893",
          gold: "#9A6318",
          green: "#0A5F55",
        },
        party: {
          rsp: "#1D4ED8",
          nc: "#15803D",
          uml: "#DC2626",
          ncp: "#7F1D1D",
          rpp: "#C2410C",
          ssp: "#6D28D9",
          others: "#475569",
        },
      },
    },
  },
  plugins: [],
};

export default config;
