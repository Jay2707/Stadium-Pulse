/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    // Tinted neutrals plus three status colours, driven by the tokens in globals.css so `.paper` can flip a section.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: "var(--bg)",
      fg: "var(--fg)",
      muted: "var(--muted)",
      line: "var(--line)",
      accent: "var(--accent)",
      normal: "var(--normal)",
    },
    fontSize: {
      sm: ["var(--step--1)", "1.45"],
      base: ["var(--step-0)", "1.55"],
      lg: ["var(--step-1)", "1.4"],
      xl: ["var(--step-2)", "1.15"],
      "2xl": ["var(--step-3)", "1"],
      "3xl": ["var(--step-4)", "0.92"],
      "4xl": ["var(--step-5)", "0.84"],
    },
    extend: {
      fontFamily: { sans: ["var(--font-archivo)", "system-ui", "sans-serif"] },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(.2,.8,.2,1)" },
    },
  },
  plugins: [],
};
