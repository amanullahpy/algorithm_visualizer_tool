/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Core semantic tokens
        background: "var(--background)",
        surface: {
          DEFAULT: "var(--surface)",
          hover: "var(--surface-hover)",
        },
        card: {
          DEFAULT: "var(--card)",
          hover: "var(--card-hover)",
        },
        popover: "var(--popover)",
        overlay: "var(--overlay)",
        border: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
          focus: "var(--border-focus)",
        },

        // Text semantic tokens
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "text-inverse": "var(--text-inverse)",

        // Brand / Primary Emerald
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
          light: "var(--primary-light)",
          border: "var(--primary-border)",
        },

        // Visualizer State Accents
        "accent-default": {
          DEFAULT: "var(--accent-default)",
          bg: "var(--accent-default-bg)",
          text: "var(--accent-default-text)",
        },
        "accent-compare": {
          DEFAULT: "var(--accent-compare)",
          hover: "var(--accent-compare-hover)",
          bg: "var(--accent-compare-bg)",
          text: "var(--accent-compare-text)",
          border: "var(--accent-compare-border)",
        },
        "accent-swap": {
          DEFAULT: "var(--accent-swap)",
          hover: "var(--accent-swap-hover)",
          bg: "var(--accent-swap-bg)",
          text: "var(--accent-swap-text)",
          border: "var(--accent-swap-border)",
        },
        "accent-sorted": {
          DEFAULT: "var(--accent-sorted)",
          hover: "var(--accent-sorted-hover)",
          bg: "var(--accent-sorted-bg)",
          text: "var(--accent-sorted-text)",
          border: "var(--accent-sorted-border)",
        },
        "accent-pivot": {
          DEFAULT: "var(--accent-pivot)",
          hover: "var(--accent-pivot-hover)",
          bg: "var(--accent-pivot-bg)",
          text: "var(--accent-pivot-text)",
          border: "var(--accent-pivot-border)",
        },
        "accent-active": {
          DEFAULT: "var(--accent-active)",
          hover: "var(--accent-active-hover)",
          bg: "var(--accent-active-bg)",
          text: "var(--accent-active-text)",
          border: "var(--accent-active-border)",
        },

        // Semantic Green Visualizer Tokens
        "viz-default": "var(--viz-default)",
        "viz-active": "var(--viz-active)",
        "viz-comparing": "var(--viz-comparing)",
        "viz-moving": "var(--viz-moving)",
        "viz-sorted": "var(--viz-sorted)",
        "viz-pivot": "var(--viz-pivot)",
        "viz-inactive": "var(--viz-inactive)",
        "viz-found": "var(--viz-found)",

        // Technical Canvas
        canvas: {
          DEFAULT: "var(--canvas-bg)",
          soft: "var(--surface)",
          grid: "var(--canvas-grid)",
          border: "var(--canvas-border)",
          night: "#090d16",
          "night-soft": "#0f172a",
        },

        // Code / Pseudocode
        code: {
          DEFAULT: "var(--code-bg)",
          border: "var(--code-border)",
          highlight: "var(--code-highlight)",
        },

        // Legacy compatibility mappings
        ink: {
          DEFAULT: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          mute: "var(--text-muted)",
          "mute-2": "var(--text-muted)",
          faint: "var(--border-strong)",
        },
        "on-primary": "var(--primary-foreground)",
        "on-dark": "#ffffff",
        hairline: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
          cool: "var(--border)",
          "cool-2": "var(--border)",
          "cool-3": "var(--border-strong)",
        },
        "primary-deep": "var(--primary-hover)",
        "primary-soft": "var(--primary)",
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        full: "9999px",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
