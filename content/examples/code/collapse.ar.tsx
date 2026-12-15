import { Code } from "@/components/okui/code";

const CODE = `{
  "name": "تطبيقي",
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

export default function CodeCollapseExample() {
  return (
    <Code
      code={CODE}
      filename="package.json"
      language="json"
      maxLines={5}
      className="w-lg max-w-full"
    />
  );
}
