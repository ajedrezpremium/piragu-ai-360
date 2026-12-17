import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          950: "#050D1A",
          900: "#0A192F",
          800: "#112240",
          700: "#1A365D",
          600: "#234E7A",
        },
        cyan: {
          electric: "#00D4FF",
          glow: "#5CEBFF",
        },
        rescue: "#FF6B00",
        foam: "#F0F7FF",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 30px rgba(0, 212, 255, 0.25)",
        "glow-lg": "0 0 60px rgba(0, 212, 255, 0.3)",
      },
      backgroundImage: {
        "ocean-gradient": "linear-gradient(135deg, #0A192F 0%, #112240 50%, #0A2E4A 100%)",
        "cyan-gradient": "linear-gradient(135deg, #00D4FF 0%, #00A3CC 100%)",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "pulse-soft": "pulse-soft 2.5s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
