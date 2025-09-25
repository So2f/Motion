/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
      "./src/app/**/*.{ts,tsx}",
      "./src/components/**/*.{ts,tsx}",
      "./src/pages/**/*.{ts,tsx}",
    ],
    theme: { extend: {} },
    plugins: [require("tailwindcss-animate")],
  };
  