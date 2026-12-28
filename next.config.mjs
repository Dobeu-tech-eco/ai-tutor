import { connectSrc } from "./lib/csp-connect.mjs";

/** @type {import('next').NextConfig} */
const csp = [
  "default-src 'self'",
  // Next.js App Router injects inline bootstrap scripts; 'unsafe-inline' is
  // required without a nonce-based middleware setup.
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${connectSrc(process.env.NEXT_PUBLIC_POSTHOG_HOST)}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Set unset flags to "0" at build time so the unused code is dropped.
  env: {
    NEXT_PUBLIC_TUTOR_OVERLAP: process.env.NEXT_PUBLIC_TUTOR_OVERLAP ?? "0",
    NEXT_PUBLIC_TUTOR_LIGHT_MOTION: process.env.NEXT_PUBLIC_TUTOR_LIGHT_MOTION ?? "0",
    NEXT_PUBLIC_TUTOR_MOTION_IDEAS: process.env.NEXT_PUBLIC_TUTOR_MOTION_IDEAS ?? "0",
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
