import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

const scriptSrc = `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}; `;
const commonDirectives =
  "object-src 'none'; " +
  "frame-ancestors 'none'; " +
  "base-uri 'self'; " +
  "form-action 'self';" +
  (isDevelopment ? "" : " upgrade-insecure-requests;");

const siteCsp =
  "default-src 'self'; " +
  scriptSrc +
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src 'self' https://fonts.gstatic.com; " +
  "img-src 'self' data: https://cdn.sanity.io; " +
  "connect-src 'self' https://cdn.sanity.io; " +
  commonDirectives;

// Sanity Studio, proje API'sine (HTTPS + WebSocket) bağlanmak, Sanity CDN'inden
// bridge betiğini ve arayüz fontlarını yüklemek ve kullanıcı avatarlarını
// göstermek zorunda; bu gevşetme yalnızca /studio için geçerli.
const studioCsp =
  "default-src 'self'; " +
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""} https://core.sanity-cdn.com; ` +
  "style-src 'self' 'unsafe-inline' https://design-system-static.sanity.io; " +
  "font-src 'self' data: https://design-system-static.sanity.io; " +
  "img-src 'self' data: blob: https:; " +
  "connect-src 'self' https://api.sanity.io https://*.api.sanity.io wss://*.api.sanity.io https://*.apicdn.sanity.io https://cdn.sanity.io https://sanity-cdn.com https://core.sanity-cdn.com; " +
  "worker-src 'self' blob:; " +
  commonDirectives;

const baseSecurityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // Eski XSS Auditor kendisi açık yaratabildiği için modern öneri "0"dır; koruma CSP ile sağlanır.
  { key: "X-XSS-Protection", value: "0" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Docker imajı için: build yalnızca çalışması gereken dosyaları .next/standalone'a toplar.
  // Vercel bu ayarı yok sayar, canlı siteyi etkilemez.
  output: "standalone",
  serverExternalPackages: ["iyzipay"],
  // iyzipay dosyalarını dinamik yüklediği için Vercel paketine elle eklenmeli (bkz. lib/iyzico.ts).
  outputFileTracingIncludes: {
    "/api/iyzico/initialize": ["./node_modules/iyzipay/lib/**/*.js"],
    "/api/iyzico/callback": ["./node_modules/iyzipay/lib/**/*.js"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
  // SRI (Subresource Integrity)
  experimental: {
    sri: {
      algorithm: 'sha384',
    },
  },
  async headers() {
    return [
      {
        // /studio dışındaki tüm yollar
        source: "/:path((?!studio(?:/|$)).*)",
        headers: [{ key: "Content-Security-Policy", value: siteCsp }, ...baseSecurityHeaders],
      },
      {
        source: "/studio/:path*",
        headers: [{ key: "Content-Security-Policy", value: studioCsp }, ...baseSecurityHeaders],
      },
    ];
  },
};

export default nextConfig;
