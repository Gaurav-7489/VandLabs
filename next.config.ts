import type { NextConfig } from "next";
import { site } from "./lib/content";

const development = process.env.NODE_ENV === "development";
const preview = process.env.VERCEL_ENV === "preview";
const analytics = !!process.env.NEXT_PUBLIC_GA_ID;
const words = (...w: (string | false)[]) => w.filter(Boolean).join(" ");

/**
 * What a page of this site may load, and from where: everything from the site itself. Statistics are only let in once
 * they are configured (lib/stored.ts), and Vercel's comment bar only on previews. Pages are served from the CDN as they
 * were built, so their inline scripts can't carry a nonce per visitor; that is why inline scripts are allowed.
 */
const contentSecurityPolicy = Object.entries({
  "default-src": "'self'",
  "script-src": words("'self' 'unsafe-inline'", development && "'unsafe-eval'", analytics && "https://www.googletagmanager.com", preview && "https://vercel.live"),
  "style-src": words("'self' 'unsafe-inline'", preview && "https://vercel.live"),
  "img-src": words("'self' data: blob:", analytics && "https://www.googletagmanager.com https://*.google-analytics.com", preview && "https://vercel.live https://vercel.com"),
  "font-src": words("'self'", preview && "https://vercel.live https://assets.vercel.com"),
  "connect-src": words("'self' data: blob:", development && "ws:", analytics && "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com", preview && "https://vercel.live wss://*.pusher.com"),
  "worker-src": "'self' blob:",
  "frame-src": preview ? "https://vercel.live" : "'none'",
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'self'",
  "frame-ancestors": "'self'",
}).map(([k, v]) => `${k} ${v}`).join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // for the page that says something broke (components/lost/Broken.tsx)
  env: { SITE_EMAIL: site.email },
  images: { formats: ["image/avif", "image/webp"] },
  experimental: { cssChunking: "graph" },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Files in /public keep their name when they change, so a browser may keep them for a day, and show what it has
      // for another week while it looks for a newer one. A picture that has to change at once gets a new name.
      { source: "/:folder(images|textures|map|brand)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      // The rendered films, the Earth and the map never change under their address: a browser keeps them for a year and
      // does not ask again. After rendering them anew, put them in a new folder. (The later rule wins.)
      ...["/images/night/:path*", "/images/services/shop/night/:path*", "/textures/:path*", "/map/:path*"].map((source) => (
        { source, headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }
      )),
    ];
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
      { source: "/cookie-policy", destination: "/cookies", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/security.txt", destination: "/.well-known/security.txt", permanent: true },
    ];
  },
};

export default nextConfig;
