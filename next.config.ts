import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // ชื่อไม่ขึ้นต้นด้วย NEXT_PUBLIC_ จึงต้องบอก Next ให้ส่งสองตัวนี้ไปฝั่งเบราว์เซอร์เอง (ค่า publishable เท่านั้น)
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
