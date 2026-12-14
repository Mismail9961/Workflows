import type { Config } from "tailwindcss";
import preset from "./design-system/tailwind.preset";

// All tokens live in design-system/tokens.json.
const config: Config = {
  presets: [preset as Config],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
};

export default config;
