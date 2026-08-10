import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        portfolio: {
          bg: "#edf5ff",
          ink: "#090e17",
          "ink-muted": "#475569",
          line: "rgba(148, 163, 184, 0.25)",
          "line-subtle": "rgba(148, 163, 184, 0.12)",
          accent: "#2563eb",
        },
      },
      fontFamily: {
        sans: ["var(--font-albert-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-fragment-mono)", "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        "editorial-ease": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
