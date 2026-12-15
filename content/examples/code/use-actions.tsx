import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CONFIG = `export default {
  // Catches mistakes early
  reactStrictMode: true,
  images: { remotePatterns: [{ hostname: "cdn.example.com" }] },
  async redirects() {
    return [{ source: "/old-page-with-a-very-long-path", destination: "/new", permanent: true }];
  },
};`;

export default function CodeUseActionsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Project config</CardTitle>
        <CardDescription>
          The first button wraps the long line, the second saves the file as next.config.ts, the
          third copies it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={CONFIG} filename="next.config.ts" language="ts" wrapToggle download />
      </CardContent>
    </Card>
  );
}
