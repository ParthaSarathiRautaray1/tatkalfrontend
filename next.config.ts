import type { NextConfig } from "next";

// Where the Laravel backend runs (php artisan serve). Change it in .env.local.
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Proxy: the browser calls  /api/bookings  on this Next.js app (port 3000),
  // and Next.js forwards it to  http://127.0.0.1:8000/api/bookings  (Laravel).
  // Because the browser only ever talks to port 3000, there are no CORS problems.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
