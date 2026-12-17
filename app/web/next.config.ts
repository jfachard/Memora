import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

const apiOrigin = process.env.API_ORIGIN ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  transpilePackages: ["@memora/shared"],
  async rewrites() {
    return [
      {
        source: "/backend/:path*",
        destination: `${apiOrigin}/:path*`,
      },
    ];
  },
};

export default withSerwist(nextConfig);
