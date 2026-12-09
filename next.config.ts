// SPDX-License-Identifier: Apache-2.0
import type { NextConfig } from "next";

const config: NextConfig = {
  // Next.js would otherwise write its own blocks into AGENTS.md on every dev/build run.
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: "standalone",
  // Bundle shiki instead of externalizing it so Bun's module resolver doesn't fail on Turbopack's
  // hashed `.next/dev/node_modules/shiki-<hash>` symlinks.
  transpilePackages: ["shiki"],
  // Pages read the theme stylesheet, the content and the registry files at build and request time.
  outputFileTracingIncludes: {
    "/*": [
      "./registry/okui/styles/theme-neutral.css",
      "./registry.json",
      "./registry/okui/**/*",
      "./public/r/**/*",
      "./content/**/*",
    ],
  },
  async rewrites() {
    // `/en/components/button.md` is the Markdown twin of `/en/components/button`; the route that
    // serves it lives under /twin. `Accept: text/markdown` reaches the same route from proxy.ts.
    return {
      beforeFiles: [
        { source: "/:locale(en|ar).md", destination: "/twin/:locale" },
        { source: "/:locale(en|ar)/:path+.md", destination: "/twin/:locale/:path+" },
      ],
    };
  },
  async headers() {
    return [
      {
        // The registry is public and read by the shadcn CLI and by browsers on other origins.
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
          { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=60" },
        ],
      },
    ];
  },
};

export default config;
