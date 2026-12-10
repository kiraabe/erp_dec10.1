import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "export",

  // Static hosting image support
  images: {
    unoptimized: true,
  },

  // Generate folder-based HTML routes
  trailingSlash: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
