import { CodeBlock } from "@/components/okui/code-block";

const CODE = `import { Button } from "@/components/okui/button";

export function Save() {
  return <Button variant="secondary">حفظ التغييرات</Button>;
}`;

export default function CodeBlockBasicExample() {
  return <CodeBlock code={CODE} filename="save.tsx" className="w-lg max-w-full" />;
}
