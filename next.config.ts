import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain HTML, CSS and JS in out/, so GitHub Pages can host it
  output: "export",
  // GitHub Pages serves the site from /<repository name>
  basePath: process.env.NODE_ENV === "production" ? "/FrontendMentor-Note-Taking-App" : "",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
