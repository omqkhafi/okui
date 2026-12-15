import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("غير موجود");
  }
  return response.json();
}`;

export default function CodeFocusExample() {
  return (
    <Code
      code={CODE}
      filename="load.ts"
      language="ts"
      lineNumbers
      focusLines={["3-5"]}
      className="w-lg max-w-full"
    />
  );
}
