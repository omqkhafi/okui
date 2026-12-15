import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const ENV = `# Local settings
DATABASE_URL=postgres://localhost:5432/app
SESSION_SECRET=change-me
PUBLIC_SITE_URL=https://example.com`;

export default function CodeUseFloatingExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>.env.example</CardTitle>
        <CardDescription>
          With no header the buttons float over the corner, shown while the pointer is over the
          block or a button has the focus.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={ENV} language="bash" header={false} variant="soft" download=".env.example" />
      </CardContent>
    </Card>
  );
}
