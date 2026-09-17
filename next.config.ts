import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      // Earlier names of the resume PDF. Links already shared (GitHub README, LinkedIn,
      // Google's index) use them, so they redirect permanently instead of 404ing.
      { source: "/AnkitKumarMishraResume.pdf", destination: "/ankit-kumar-mishra-resume.pdf", permanent: true },
      { source: "/AnkitKumarMishra-Resume.pdf", destination: "/ankit-kumar-mishra-resume.pdf", permanent: true },
    ];
  },
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/admin(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      {
        source: "/ankit-kumar-mishra-resume.pdf",
        // Opens in the browser as before; "Save" names the file readably.
        headers: [{ key: "Content-Disposition", value: 'inline; filename="Ankit-Kumar-Mishra-Resume.pdf"' }],
      },
      {
        source: "/(.*)\\.(pdf|svg|jpg|png|txt)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
