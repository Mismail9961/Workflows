import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
import tokens from "./tokens.json";

const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;
const names = [
  ...Object.keys(tokens.color.semantic.light),
  ...Object.keys(tokens.color.status.light),
];

const colors: Record<string, string> = Object.fromEntries(names.map((n) => [n, channel(n)]));
const neutral = Object.fromEntries(Object.keys(tokens.color.neutral).map((k) => [k, channel(`neutral-${k}`)]));

const preset: Partial<Config> = {
  // Only used for icon swaps; colors switch through CSS variables.
  darkMode: ["variant", ["&:where(.dark, .dark *)", "@media (prefers-color-scheme: dark) { &:where(:not(.light, .light *)) }"]],
  theme: {
    colors: { transparent: "transparent", current: "currentColor", ...colors, neutral, overlay: tokens.color.overlay },
    screens: tokens.breakpoint,
    fontSize: Object.fromEntries(
      Object.entries(tokens.fontSize).map(([k, [size, lineHeight]]) => [k, [size!, { lineHeight: lineHeight! }]]),
    ),
    borderRadius: { none: "0", ...tokens.radius },
    boxShadow: { none: "none", sm: "var(--shadow-1)", DEFAULT: "var(--shadow-2)", md: "var(--shadow-2)", lg: "var(--shadow-3)" },
    zIndex: Object.fromEntries(Object.entries(tokens.zIndex).map(([k, v]) => [k, String(v)])),
    transitionDuration: { DEFAULT: "var(--duration-base)", fast: "var(--duration-fast)", base: "var(--duration-base)", slow: "var(--duration-slow)" },
    transitionTimingFunction: { DEFAULT: "var(--ease)", standard: "var(--ease)" },
    extend: {
      fontFamily: { sans: [tokens.font.sans], mono: [tokens.font.mono] },
      spacing: { sidebar: "var(--sidebar-width)", topbar: "var(--topbar-height)", touch: "var(--touch-target)" },
      minHeight: { touch: "var(--touch-target)" },
      minWidth: { touch: "var(--touch-target)" },
      maxWidth: { narrow: tokens.container.narrow, page: tokens.container.default, wide: tokens.container.wide },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        rise: { from: { opacity: "0", transform: "translateY(16px)" } },
        grow: { from: { transform: "scaleX(0)" } },
        flow: { to: { strokeDashoffset: "-24" } },
        marquee: { to: { transform: "translateX(-50%)" } },
        drift: { to: { transform: "translate3d(var(--drift-x, 80px), var(--drift-y, -60px), 0) scale(1.15)" } },
        "grid-pan": { to: { backgroundPosition: "0 64px" } },
        beam: { from: { transform: "translateX(-30vw)" }, to: { transform: "translateX(130vw)" } },
      },
      // Entrances end in the element's own style, so reduced motion (globals.css) leaves everything visible.
      animation: {
        rise: "rise 0.8s var(--ease) both",
        grow: "grow 1.2s var(--ease) both",
        flow: "flow 1.1s linear infinite",
        marquee: "marquee 40s linear infinite",
        drift: "drift 16s ease-in-out infinite alternate",
        "grid-pan": "grid-pan 2.4s linear infinite",
        beam: "beam 7s linear infinite",
      },
    },
  },
  plugins: [animate],
};

export default preset;
