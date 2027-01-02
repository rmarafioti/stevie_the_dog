// Next.js config. next/image may load remote images only from this website's own Cloudinary
// folders (docs/cms/client-website.md → Images), never from all of res.cloudinary.com. Every route
// sends the security headers below (CLAUDE.md → Security).

// Development only: React needs eval for its error messages, and hot reload needs a websocket.
const IS_DEV = process.env.NODE_ENV === "development";

// What the browser may load, and from where. It starts strict: anything else the site uses is
// blocked until its origin is added here. This site loads nothing from elsewhere but its Cloudinary
// images (docs/site.md, Embeds). Before adding something that does, follow
// docs/cms/client-website.md → Security policy. The CMS isn't listed: only the server calls it.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // 'unsafe-inline' because Next.js puts each page's data in inline scripts, and a static page
  // can't carry the per-request nonce that would allow only those.
  `script-src 'self' 'unsafe-inline'${IS_DEV ? " 'unsafe-eval'" : ""}`,
  // Inline event handlers (onerror="...") stay blocked all the same.
  "script-src-attr 'none'",
  // 'unsafe-inline' because next/image and Next.js's own error pages use inline styles.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https://res.cloudinary.com/dzpne110u/",
  "font-src 'self'",
  `connect-src 'self'${IS_DEV ? " ws:" : ""}`,
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The same rule as frame-ancestors, for browsers that don't support it.
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Two years. No includeSubDomains or preload: the client's domain may have subdomains that
  // aren't ours, and one without HTTPS would stop working.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
  images: {
    remotePatterns: [
      // Uploads from the CMS: production, then local testing.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dzpne110u/image/upload/*/3dwd/steviethedog/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dzpne110u/image/upload/*/3dwd-dev/steviethedog/**",
      },
      // This website's own static images.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dzpne110u/image/upload/**/stevie_the_dog/**",
      },
    ],
  },
};

export default nextConfig;
