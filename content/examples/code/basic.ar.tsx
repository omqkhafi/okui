import { Code } from "@/components/okui/code";

const CODE = `import { Button } from "@/components/okui/button";

export function Save() {
  return <Button variant="secondary">حفظ التغييرات</Button>;
}`;

export default function CodeBasicExample() {
  return <Code code={CODE} filename="save.tsx" className="w-lg max-w-full" />;
}
