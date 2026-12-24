import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Product pages. `wait` (amber) has one meaning everywhere:
        // something is waiting for the reader's decision.
        ink: "#0A1A2B",
        mist: "#E8EDF2",
        quiet: "#4A5A6A",
        rule: "#C9D3DC",
        primary: "#1746F5",
        wait: "#FFB000",
        accent: "#ff6b35", // Group Chat's Summarize button
      },
      fontFamily: {
        // Product pages (next/font, see app/_site/fonts.ts).
        head: ["var(--font-head)", '"Avenir Next"', '"Segoe UI"', "sans-serif"],
        text: ["var(--font-text)", '"Avenir Next"', '"Segoe UI"', "sans-serif"],
      },
      spacing: {
        gutter: "clamp(20px, 5.5vw, 80px)",
        section: "clamp(72px, 9vw, 136px)"
      },
      maxWidth: { site: "calc(1280px + 2 * clamp(20px, 5.5vw, 80px))" }
    }
  },
  plugins: []
} satisfies Config;
