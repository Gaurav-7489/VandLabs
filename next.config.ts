import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Preserve URLs from the previous Framer site.
  async redirects() {
    return [
      { source: "/works/bhoomi.builders", destination: "/works/bhoomi-builders", permanent: true },
      { source: "/works/simplyes.de", destination: "/works/simplyes", permanent: true },
      { source: "/thank-you", destination: "/contact", permanent: true },
      { source: "/works/automotive-intelligence", destination: "/products/automotive-intelligence", permanent: true },
      { source: "/work", destination: "/works", permanent: true },
      { source: "/work/:slug", destination: "/works/:slug", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
    ];
  },
};

export default nextConfig;
