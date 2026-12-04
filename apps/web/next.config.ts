import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@arcgate/shared"],
  async rewrites() {
    return [{ source: "/gateway/:path*", destination: "http://localhost:4020/:path*" }];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=63072000" },
    ] }];
  },
};

export default nextConfig;
