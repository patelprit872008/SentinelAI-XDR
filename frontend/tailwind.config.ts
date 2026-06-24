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
        cyber: {
          bg: "#070b12",
          panel: "#0d1320",
          card: "#111827",
          border: "#1e293b",
          muted: "#64748b",
          cyan: "#22d3ee",
          green: "#34d399",
          red: "#f87171",
          amber: "#fbbf24",
          purple: "#a78bfa",
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(34, 211, 238, 0.15)",
        "glow-red": "0 0 20px rgba(248, 113, 113, 0.2)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
    },
  },
  plugins: [],
};

export default config;
