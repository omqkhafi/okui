import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const ENV = `# إعدادات محلية
DATABASE_URL=postgres://localhost:5432/app
SESSION_SECRET=change-me
PUBLIC_SITE_URL=https://example.com`;

export default function CodeUseFloatingExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>.env.example</CardTitle>
        <CardDescription>
          بلا رأس تطفو الأزرار فوق الزاوية، وتظهر ما دام المؤشر فوق الكتلة أو التركيز على زر.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={ENV} language="bash" header={false} variant="soft" download=".env.example" />
      </CardContent>
    </Card>
  );
}
