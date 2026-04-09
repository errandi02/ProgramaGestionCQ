import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fbf4ef",
          100: "#f6e7db",
          200: "#edcab2",
          300: "#dfa47e",
          400: "#cf7647",
          500: "#be5728",
          600: "#a34621",
          700: "#87381d",
          800: "#6e301c",
          900: "#592919"
        },
        accent: "#6d9773",
        ink: "#231813",
        cream: "#fffaf4"
      },
      fontFamily: {
        sans: ['"Avenir Next"', "Avenir", '"Segoe UI"', "sans-serif"],
        display: ['"Iowan Old Style"', '"Palatino Linotype"', "serif"]
      },
      boxShadow: {
        card: "0 20px 45px -24px rgba(35, 24, 19, 0.35)"
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(190,87,40,0.18), transparent 36%), radial-gradient(circle at 80% 20%, rgba(109,151,115,0.16), transparent 26%)"
      }
    }
  },
  plugins: []
};

export default config;
