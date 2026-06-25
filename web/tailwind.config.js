/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F7F5",
        card: "#EFEFEC",
        ink: "#111111",
        muted: "#6B6B68",
        line: "#E3E3E0",
        accent: "#1F9D55",
      },
    },
  },
  plugins: [],
};
