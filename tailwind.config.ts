import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBFAF7",
        ink: "#1F1A17",
        toast: { DEFAULT: "#F5A524", deep: "#B45F06", tint: "#FFF0CC" },
        line: "#ECE6DA",
        leaf: "#2F8F5B",
        berry: "#C2410C",
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "system-ui", "sans-serif"],
        sans: ["Figtree", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
