import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

// The escape sequences a test runner prints. They color the output and are never in the copy.
const RUN = [
  "\u001b[1m RUN \u001b[22m \u001b[36mv3.2.0\u001b[39m /app",
  "",
  " \u001b[32m✓\u001b[39m save.test.ts \u001b[2m(4 tests)\u001b[22m \u001b[2m12ms\u001b[22m",
  " \u001b[31m✗\u001b[39m load.test.ts \u001b[2m(2 tests | 1 failed)\u001b[22m",
  "   \u001b[31mAssertionError:\u001b[39m expected 404 to be 200",
  "",
  " \u001b[33mWarning:\u001b[39m one test took longer than 100ms",
  " \u001b[1mTests\u001b[22m  \u001b[31m1 failed\u001b[39m | \u001b[32m5 passed\u001b[39m",
].join("\n");

export default function CodeUseAnsiExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A test run</CardTitle>
        <CardDescription>
          Paste what a terminal printed, escapes and all. Red, green, yellow and cyan become the
          theme colors, and the copy is the plain text.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={RUN} filename="vitest" language="ansi" wrap />
      </CardContent>
    </Card>
  );
}
