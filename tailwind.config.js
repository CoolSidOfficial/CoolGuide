/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
    "./src/mdx-components.js",
  ],
  theme: {
    extend: {
      // Design tokens. Values live in globals.css as CSS variables so they can be
      // reused in plain CSS (prose, focus rings) and tuned in one place.
      colors: {
        canvas: "rgb(var(--cg-canvas) / <alpha-value>)",
        surface: "rgb(var(--cg-surface) / <alpha-value>)",
        elevated: "rgb(var(--cg-elevated) / <alpha-value>)",
        line: "rgb(var(--cg-line) / <alpha-value>)",
        fg: "rgb(var(--cg-fg) / <alpha-value>)",
        muted: "rgb(var(--cg-muted) / <alpha-value>)",
        subtle: "rgb(var(--cg-subtle) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--cg-accent) / <alpha-value>)",
          strong: "rgb(var(--cg-accent-strong) / <alpha-value>)",
          ink: "rgb(var(--cg-accent-ink) / <alpha-value>)",
        },
        warn: "rgb(var(--cg-warn) / <alpha-value>)",
        danger: "rgb(var(--cg-danger) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: {
        page: "76rem",
        prose: "44rem",
      },
      borderRadius: {
        card: "1.5rem",
      },
      boxShadow: {
        card: "0 1px 0 0 rgb(255 255 255 / 0.03) inset, 0 12px 32px -16px rgb(0 0 0 / 0.6)",
        pop: "0 24px 64px -24px rgb(0 0 0 / 0.8)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 220ms ease-out both",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};
