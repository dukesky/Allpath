import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101727",
        fog: "#f4f6fb",
        primary: "#0958d9",
        accent: "#ff6b35",
        // Personal site (/tian, /blog): values come from CSS variables in
        // globals.css so the pages follow the reader's light/dark setting.
        "p-bg": "var(--p-bg)",
        "p-raise": "var(--p-raise)",
        "p-ink": "var(--p-ink)",
        "p-body": "var(--p-body)",
        "p-muted": "var(--p-muted)",
        "p-rule": "var(--p-rule)",
        "p-link": "var(--p-link)",
        "p-warm": "var(--p-warm)"
      },
      fontFamily: {
        display: ['"Iowan Old Style"', '"Palatino Linotype"', "Palatino", '"Book Antiqua"', "Georgia", "serif"],
        prose: ["Charter", '"Bitstream Charter"', '"Iowan Old Style"', '"Sitka Text"', "Cambria", "Georgia", "serif"]
      }
    }
  },
  plugins: []
} satisfies Config;
