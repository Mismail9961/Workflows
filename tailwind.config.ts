import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      background: color("background"),
      foreground: color("foreground"),
      surface: color("surface"),
      muted: { DEFAULT: color("muted"), foreground: color("muted-foreground") },
      border: color("border"),
      primary: { DEFAULT: color("primary"), foreground: color("primary-foreground") },
      ring: color("ring"),
      success: color("success"),
      warning: color("warning"),
      danger: color("danger"),
      info: color("info"),
    },
    fontSize: {
      xs: ["0.75rem", { lineHeight: "1rem" }],
      sm: ["0.875rem", { lineHeight: "1.25rem" }],
      base: ["0.9375rem", { lineHeight: "1.5rem" }],
      lg: ["1.125rem", { lineHeight: "1.75rem" }],
      xl: ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }],
      "2xl": ["2.25rem", { lineHeight: "2.5rem", letterSpacing: "-0.02em" }],
    },
    borderRadius: {
      none: "0",
      sm: "calc(var(--radius) - 2px)",
      DEFAULT: "var(--radius)",
      md: "var(--radius)",
      lg: "calc(var(--radius) + 2px)",
      full: "9999px",
    },
    extend: {
      fontFamily: { sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"] },
      spacing: { sidebar: "var(--sidebar-width)", topbar: "var(--topbar-height)" },
    },
  },
  plugins: [animate],
};

export default config;
