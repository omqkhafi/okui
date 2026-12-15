import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("غير موجود");
  }
  return response.json();
}`;

export default function CodeLineNumbersExample() {
  return (
    <Code
      code={CODE}
      filename="load.ts"
      language="ts"
      lineNumbers
      startLine={12}
      highlightLines={[14, "15-16"]}
      className="w-lg max-w-full"
    />
  );
}
