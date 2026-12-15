import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("Not found");
  }
  return response.json();
}`;

export default function CodeUseFocusExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Where it throws</CardTitle>
        <CardDescription>
          Only lines 3 to 5 are in focus. Move the pointer over the code, or Tab into it, and the
          rest comes back.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={CODE} filename="load.ts" language="ts" lineNumbers focusLines={["3-5"]} />
      </CardContent>
    </Card>
  );
}
