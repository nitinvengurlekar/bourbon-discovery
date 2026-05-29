import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        barrel: "#8A4F2A",
        copper: "#B86B3E",
        rye: "#D7A64A",
        charcoal: "#25211D",
        paper: "#FAF7F1",
      },
    },
  },
  plugins: [],
};

export default config;
