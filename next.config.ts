// SPDX-License-Identifier: Apache-2.0
import type { NextConfig } from "next";

const config: NextConfig = {
  // Next.js would otherwise write its own blocks into AGENTS.md on every dev/build run.
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: "standalone",
  // Pages read the theme stylesheet, the content, the registry files and the icon set at build and
  // request time. The home page in a stored look is drawn on request and reads the icon set.
  outputFileTracingIncludes: {
    "/*": [
      "./registry/okui/styles/theme-neutral.css",
      "./registry.json",
      "./registry/okui/**/*",
      "./content/**/*",
      "./icons/source/**/*",
    ],
  },
  async rewrites() {
    // `/en/docs/components/button.md` is the Markdown twin of `/en/docs/components/button`; the route that
    // serves it lives under /twin. `Accept: text/markdown` reaches the same route from proxy.ts.
    return {
      beforeFiles: [
        // The short address of the `init` item, for `shadcn init https://ui.omqkhafi.dev/init`.
        { source: "/init", destination: "/r/init.json" },
        { source: "/:locale(en|ar).md", destination: "/twin/:locale" },
        { source: "/:locale(en|ar)/:path+.md", destination: "/twin/:locale/:path+" },
      ],
    };
  },
  async redirects() {
    // The docs moved under /docs. The addresses they had before still answer, with the page's new
    // address: `/en/components/button` and its Markdown twin `/en/components/button.md`.
    const sections = "installation|components|themes|foundation";
    return [
      // The Corrections page was removed, at every address it had. Each answers with the docs home.
      ...["/:locale(en|ar)/docs/corrections", "/:locale(en|ar)/corrections"].flatMap((source) => [
        { source, destination: "/:locale/docs", permanent: true },
        { source: `${source}.md`, destination: "/:locale/docs.md", permanent: true },
      ]),
      ...["/docs/corrections", "/corrections"].map((source) => ({
        source,
        destination: "/docs",
        permanent: true,
      })),
      // The theme generator became the Create page, at every address it ever had (before and after
      // the docs moved under /docs). The query comes along, and Create reads the generator's own
      // parameters (base, accent, hue, tint, color), so a shared link still opens its look.
      ...["/:locale(en|ar)/docs/themes/generator", "/:locale(en|ar)/themes/generator"].flatMap(
        (source) => [
          { source, destination: "/:locale/create", permanent: true },
          { source: `${source}.md`, destination: "/:locale/create.md", permanent: true },
        ],
      ),
      // Colors left the docs and became a page of its own, at every address it had.
      ...["/:locale(en|ar)/docs/themes/colors", "/:locale(en|ar)/themes/colors"].flatMap(
        (source) => [
          { source, destination: "/:locale/colors", permanent: true },
          { source: `${source}.md`, destination: "/:locale/colors.md", permanent: true },
        ],
      ),
      // Trigger Menu and Mention Input are the `triggers` of a Textarea, and of an Input for one line.
      ...[
        ["textarea/trigger-menu", "textarea"],
        ["textarea/mention-input", "textarea"],
        ["textarea/triggers", "textarea"],
        ["trigger-menu", "textarea"],
        ["mention-input", "textarea"],
      ].flatMap(([from, to]) =>
        ["/:locale(en|ar)", ""].flatMap((prefix) =>
          ["/docs/components", "/components"].flatMap((base) => {
            const source = `${prefix}${base}/${from}`;
            const destination = `${prefix.replace("(en|ar)", "")}/docs/components/${to}`;
            return [
              { source, destination: `${destination}#triggers`, permanent: true },
              { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
            ];
          }),
        ),
      ),
      // Tag Input sits under Input.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        ["/docs/components", "/components"].flatMap((base) => {
          const source = `${prefix}${base}/tag-input`;
          const destination = `${prefix.replace("(en|ar)", "")}/docs/components/input/tag-input`;
          return [
            { source, destination, permanent: true },
            { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
          ];
        }),
      ),
      // Expanding Search is now ExpandingInput around any field.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        ["/docs/components", "/components"].flatMap((base) => {
          const source = `${prefix}${base}/input/expanding-search`;
          const destination = `${prefix.replace("(en|ar)", "")}/docs/components/input/expanding`;
          return [
            { source, destination, permanent: true },
            { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
          ];
        }),
      ),
      // Morph Select is the `morph` of a Select.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        ["/docs/components", "/components"].flatMap((base) => {
          const source = `${prefix}${base}/select/morph-select`;
          const destination = `${prefix.replace("(en|ar)", "")}/docs/components/select`;
          return [
            { source, destination: `${destination}#morph`, permanent: true },
            { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
          ];
        }),
      ),
      // Expanding Toolbar is now the Toolbar's expanding labels.
      ...[
        "/:locale(en|ar)/docs/components/button/expanding",
        "/docs/components/button/expanding",
      ].flatMap((source) => {
        const destination = source
          .replace("button/expanding", "button/toolbar")
          .replace("(en|ar)", "");
        return [
          { source, destination, permanent: true },
          { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
        ];
      }),
      // Toggle and Toolbar moved under Button.
      ...["toggle", "toolbar"].flatMap((page) =>
        ["/:locale(en|ar)", ""].flatMap((prefix) => {
          const source = `${prefix}/docs/components/${page}`;
          const destination = `${prefix.replace("(en|ar)", "")}/docs/components/button/${page}`;
          return [
            { source, destination, permanent: true },
            { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
          ];
        }),
      ),
      // Code Block became Code, and its command page is a section of the Code page.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        [
          ["code-block/command", "code#command"],
          ["code/command", "code#command"],
          ["code-block", "code"],
        ].flatMap(([from, to]) => {
          const source = `${prefix}/docs/components/${from}`;
          const destination = `${prefix.replace("(en|ar)", "")}/docs/components/${to}`;
          return [
            { source, destination, permanent: true },
            {
              source: `${source}.md`,
              destination: `${destination.split("#")[0]}.md`,
              permanent: true,
            },
          ];
        }),
      ),
      // Confirm moved under Button.
      ...[
        "/:locale(en|ar)/docs/components/confirm-morph",
        "/docs/components/confirm-morph",
      ].flatMap((source) => {
        const destination = source
          .replace("confirm-morph", "button/confirm")
          .replace("(en|ar)", "");
        return [
          { source, destination, permanent: true },
          { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
        ];
      }),
      // Motion principles, Reactions and Morph behavior were merged into Interaction.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        [
          ["motion", "interaction"],
          ["micro-interactions", "interaction#reactions"],
          ["morph", "interaction#morph"],
        ].flatMap(([from, to]) =>
          ["/docs/foundation", "/foundation"].flatMap((base) => {
            const source = `${prefix}${base}/${from}`;
            const destination = `${prefix.replace("(en|ar)", "")}/docs/foundation/${to}`;
            return [
              { source, destination, permanent: true },
              {
                source: `${source}.md`,
                destination: `${destination.split("#")[0]}.md`,
                permanent: true,
              },
            ];
          }),
        ),
      ),
      // Patterns was removed; Chat sits in the AI category of Components.
      ...["/:locale(en|ar)", ""].flatMap((prefix) =>
        [
          ["/docs/patterns/chat", "/docs/components/chat"],
          ["/docs/patterns", "/docs/components"],
        ].flatMap(([from, to]) => {
          const source = `${prefix}${from}`;
          const destination = `${prefix.replace("(en|ar)", "")}${to}`;
          return [
            { source, destination, permanent: true },
            { source: `${source}.md`, destination: `${destination}.md`, permanent: true },
          ];
        }),
      ),
      {
        source: `/:locale(en|ar)/:section(${sections})/:path*`,
        destination: "/:locale/docs/:section/:path*",
        permanent: true,
      },
      {
        source: `/:locale(en|ar)/:section(${sections}).md`,
        destination: "/:locale/docs/:section.md",
        permanent: true,
      },
      {
        source: `/:section(${sections})/:path*`,
        destination: "/docs/:section/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    // The registry is public and read by the shadcn CLI and by browsers on other origins.
    const registry = [
      { key: "Access-Control-Allow-Origin", value: "*" },
      { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
      { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=60" },
    ];
    return ["/r/:path*", "/init"].map((source) => ({ source, headers: registry }));
  },
};

export default config;
