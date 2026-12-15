import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CONFIG = `export default {
  // يلتقط الأخطاء مبكرًا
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
        <CardTitle>إعدادات المشروع</CardTitle>
        <CardDescription>
          الزر الأول يلفّ السطر الطويل، والثاني يحفظ الملف باسم next.config.ts، والثالث ينسخه.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={CONFIG} filename="next.config.ts" language="ts" wrapToggle download />
      </CardContent>
    </Card>
  );
}
