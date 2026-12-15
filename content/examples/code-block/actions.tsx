import { CodeBlock } from "@/components/okui/code-block";

const ENV = `# Local settings
DATABASE_URL=postgres://localhost:5432/app
SESSION_SECRET=change-me
PUBLIC_SITE_URL=https://example.com`;

const CONFIG = `export default {
  // Catches mistakes early
  reactStrictMode: true,
  images: { remotePatterns: [{ hostname: "cdn.example.com" }] },
  async redirects() {
    return [{ source: "/old-page-with-a-very-long-path", destination: "/new", permanent: true }];
  },
};`;

export default function CodeBlockActionsExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <CodeBlock code={CONFIG} filename="next.config.ts" language="ts" wrapToggle download />
      <CodeBlock code={ENV} language="bash" header={false} variant="soft" download=".env.example" />
    </div>
  );
}
