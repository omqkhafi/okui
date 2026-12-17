import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `{
  "name": "my-app",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "16.0.0",
    "react": "19.2.0"
  }
}`;

export default function CodeUseCollapseExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>package.json</CardTitle>
        <CardDescription>
          Five lines show, the last one fades, and the button under them opens the rest in place.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code variant="bare" code={CODE} filename="package.json" language="json" maxLines={5} />
      </CardContent>
    </Card>
  );
}
