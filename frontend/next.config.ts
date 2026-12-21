import type { NextConfig } from "next";

const API = process.env.API_URL || "http://localhost:7041";

const nextConfig: NextConfig = {
  // Django memakai garis miring di akhir URL; jangan dipotong oleh Next.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return {
      fallback: [
        { source: "/api/:path*/", destination: `${API}/api/:path*/` },
        { source: "/api/:path*", destination: `${API}/api/:path*` },
      ],
    };
  },
};

export default nextConfig;
