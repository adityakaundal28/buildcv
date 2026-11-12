import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Browser binaries must be loaded from node_modules at runtime, not bundled.
  serverExternalPackages: ["playwright-core", "@sparticuz/chromium"],
  // The PDF exporter reads the template stylesheet from disk.
  outputFileTracingIncludes: {
    "/api/export/[format]": ["./src/components/templates/templates.css"],
    // Markdown for advice articles and static pages is read from disk.
    "/**": ["./content/**/*.md"],
    // Versioned AI prompts are read from disk.
    "/api/fix/**": ["./prompts/**/*.md"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
