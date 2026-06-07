import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1A5276",
        secondary: "#2E86C1",
        light: "#D4E6F1",
        success: "#1E8449",
        warning: "#D4AC0D",
        danger: "#C0392B",
        text: "#1C2833",
        subtle: "#566573"
      },
      boxShadow: {
        soft: "0 8px 24px rgba(26, 82, 118, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
