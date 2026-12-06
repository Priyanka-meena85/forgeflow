import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy.
 * - script-src keeps 'unsafe-inline' because Next.js injects inline bootstrap scripts and we
 *   render static pages without per-request nonces; external script hosts are still allow-listed.
 * - 'unsafe-eval' is only needed by the dev server (React Refresh).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.ingest.sentry.io${isDev ? " ws: wss:" : ""}`,
  "frame-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self' https://vercel.com https://*.vercel.com https://*.vercel.app",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  // Never ship browser source maps to production (prevents source-code disclosure).
  productionBrowserSourceMaps: false,
  // Don't advertise the framework in an `X-Powered-By` header.
  poweredByHeader: false,
  compress: true,
  // NOTE: DATABASE_URL used to be inlined here via `env`, which baked credentials into the
  // build output. It is now read at runtime only (see lib/db.ts).
  images: {
    formats: ["image/avif", "image/webp"],
    // Only local images are optimized. A wildcard `hostname: "**"` turned /_next/image into an
    // open proxy (SSRF / bandwidth abuse). Add specific trusted CDNs here if ever needed.
    remotePatterns: [],
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // Authenticated API responses must never be cached by shared caches/CDNs.
        source: "/api/(.*)",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
  },
  async redirects() {
    return [
      // Consolidate duplicate auth URLs onto one canonical path.
      { source: "/login", destination: "/auth/login", permanent: true },
      { source: "/register", destination: "/auth/register", permanent: true },
      { source: "/signup", destination: "/auth/register", permanent: true },
    ];
  },
};

export default nextConfig;
