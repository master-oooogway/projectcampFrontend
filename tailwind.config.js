/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          50: "#f1f0fe",
          100: "#e4e2fd",
          200: "#c9c5fb",
          300: "#a8a1f7",
          400: "#8b81f2",
          500: "#6d5fec",
          600: "#5a4bd4",
          700: "#483ca9",
          800: "#372e7e",
          900: "#241f53",
        },
        camp: {
          teal: "#17b8a6",
          tealDark: "#0e8577",
          amber: "#f2a93b",
          ridge: "#2b2f6b",
        },
        ink: {
          950: "#0a0c1b",
          900: "#0f1226",
          800: "#161a33",
          700: "#20244a",
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 18, 38, 0.04), 0 12px 24px -12px rgba(15, 18, 38, 0.12)",
        glow: "0 0 0 1px rgba(109, 95, 236, 0.15), 0 8px 30px -8px rgba(109, 95, 236, 0.35)",
      },
      backgroundImage: {
        "ridge-light":
          "linear-gradient(180deg, rgba(109,95,236,0.08) 0%, rgba(23,184,166,0.04) 100%)",
        "ridge-dark":
          "linear-gradient(180deg, rgba(109,95,236,0.16) 0%, rgba(23,184,166,0.06) 100%)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "70%": { transform: "scale(1.6)", opacity: "0" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.2,0.6,0.4,1) infinite",
        "fade-up": "fade-up 0.35s ease-out both",
      },
    },
  },
  plugins: [],
};
