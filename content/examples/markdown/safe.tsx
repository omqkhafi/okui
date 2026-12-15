import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `Text a model wrote is not trusted.

- [Click me](javascript:alert(1)) is only text, since its address is not safe.
- <img src=x onerror=alert(1)> is shown as it was written.
- [A real link](https://example.com) opens in a new tab.`;

// Only web, mail, phone and relative addresses become links, and HTML is never read as HTML.
export default function MarkdownSafeExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>What is not trusted</CardTitle>
        <CardDescription>Nothing the text says can run.</CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
