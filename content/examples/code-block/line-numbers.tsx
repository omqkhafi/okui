import { CodeBlock } from "@/components/okui/code-block";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("Not found");
  }
  return response.json();
}`;

export default function CodeBlockLineNumbersExample() {
  return (
    <CodeBlock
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
