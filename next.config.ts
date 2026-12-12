import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // These names do not start with NEXT_PUBLIC_, so tell Next to expose both to the browser (publishable values only)
  env: {
    NEXT_PUBLIC1: process.env.NEXT_PUBLIC1,
    NEXT_PUBLIC2: process.env.NEXT_PUBLIC2,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
