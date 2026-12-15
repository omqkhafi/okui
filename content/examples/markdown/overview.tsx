import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `## Why the build fails

The error comes from \`save.ts\`: the total is a **string**, and \`items.length\` is a number. Two ways to fix it:

1. Convert once, where the value is read.
2. Type the field as a number in [the schema](https://example.com/docs/schema).

\`\`\`ts
const total = Number(form.total);
\`\`\`

> Run \`bun run build\` again after the change.`;

// A reply as a model writes it. Each block takes its own direction, code is always left to right,
// and a link to another site opens in a new tab and tells a screen reader so.
export default function MarkdownOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A reply</CardTitle>
        <CardDescription>
          Headings, lists, code, quotes and links in OKUI's own type.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
