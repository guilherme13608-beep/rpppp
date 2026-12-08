import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          deep: "#0a1610",
          shadow: "#12261c",
          moss: "#161f1a",
          bark: "#1c1612",
          canopy: "#1d3326",
        },
        parchment: {
          ivory: "#e8e2d5",
          muted: "#b8ae9c",
          dim: "#8c8270",
        },
        bronze: {
          DEFAULT: "#8c734b",
          light: "#c5a059",
          gold: "#d4af37",
          dark: "#5c4a2e",
        },
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "Georgia", "serif"],
        serif: ["var(--font-crimson)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        grimoire: "0 10px 40px -10px rgba(0, 0, 0, 0.75), inset 0 1px 0 0 rgba(197, 160, 89, 0.14)",
        "bronze-glow": "0 0 18px rgba(212, 175, 55, 0.18)",
        "hp-glow": "0 0 14px rgba(180, 42, 54, 0.45)",
        "mana-glow": "0 0 14px rgba(42, 132, 180, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
