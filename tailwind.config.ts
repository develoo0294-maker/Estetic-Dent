import type { Config } from "tailwindcss";
export default { content: ["./src/**/*.{ts,tsx}"], theme: { extend: {
  colors: { bg: "#090d0b", panel: "#101714", line: "#22332a", em: "#22c55e", mint: "#4ade80" },
  fontFamily: { display: ["var(--display)", "sans-serif"], body: ["var(--body)", "serif"] } } } } satisfies Config;
