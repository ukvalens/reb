module.exports = {
  purge: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  darkMode: "class", // or 'media' or 'class'
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#edf9ff",
          100: "#dbf2ff",
          300: "#cdedff",
          400: "#70bdff",
          700: "#0088ff",
          800: "#0076dd",
          900: "#005198",
          dark: "#03a9f4",
        },
        dark: {
          100: "e5e7eb",
          800: "#1e293b",
          900: "#0f172a",
          border: "#03a9f4",
        },
        accent: {
          200: "#fff6ed",
          400: "#FEF0E0",
          500: "#fce4cd",
          600: "#ffc686",
          800: "#F79121",
          900: "#B76103",
          950: "#7a4205",
        },
      },
      backgroundImage: {
        "hero-pattern-home": "url('./assets/reb_img3.jpeg')",
        "hero-pattern-profile": "url('./assets/ProfileBackground.svg')",
      },
    },
  },
  variants: {
    extend: {},
  },
  plugins: [],
};
