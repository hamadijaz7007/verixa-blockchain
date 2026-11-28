/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#050914",
          900: "#0A1224",
          800: "#101B30",
          700: "#162440",
        },
        cyan: {
          accent: "#16C8FF",
          highlight: "#8DEBFF",
        },
        blue: {
          accent: "#4778FF",
        },
        txt: {
          primary: "#F4F8FF",
          secondary: "#91A3BC",
        },
        status: {
          success: "#20DDA0",
          error: "#FF5C78",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Sora", "system-ui", "sans-serif"],
        sora: ["Sora", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 30px rgba(22, 200, 255, 0.16)",
        "glow-strong": "0 0 42px rgba(22, 200, 255, 0.28)",
        "glow-success": "0 0 32px rgba(32, 221, 160, 0.22)",
        "glow-error": "0 0 32px rgba(255, 92, 120, 0.22)",
      },
    },
  },
  plugins: [],
};

