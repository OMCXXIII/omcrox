import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        brand: "#2446A6",
        canvas: "#F5F7FB"
      },
      boxShadow: {
        soft: "0 12px 35px rgba(20, 34, 66, 0.07)"
      }
    }
  },
  plugins: []
};

export default config;
