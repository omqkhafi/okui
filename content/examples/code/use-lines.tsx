import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("Not found");
  }
  return response.json();
}`;

export default function CodeUseLinesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>An excerpt of load.ts</CardTitle>
        <CardDescription>
          It starts at line 12, and lines 14 to 16 are marked. Select the code: the numbers stay out
          of it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code
          variant="bare"
          code={CODE}
          filename="load.ts"
          language="ts"
          lineNumbers
          startLine={12}
          highlightLines={[14, "15-16"]}
        />
      </CardContent>
    </Card>
  );
}
