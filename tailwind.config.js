/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pulse: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#1877f2",
          600: "#166fe5",
          700: "#1558b0",
        },
      },
    },
  },
  plugins: [],
};
