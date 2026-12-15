import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Terminal } from "@/components/okui/terminal";

const PASSED = [
  "bun test v1.2",
  "",
  "\u001b[32m✓\u001b[0m parses a plain heading",
  "\u001b[32m✓\u001b[0m closes a code fence",
  "\u001b[32m✓\u001b[0m keeps a table together",
  "\u001b[32m✓\u001b[0m reads a task list",
  "",
  "\u001b[32m4 pass\u001b[0m",
  "0 fail",
  "Ran 4 tests in 38ms.",
].join("\n");
const FAILED =
  "bun test v1.2\n\n\u001b[31m✗\u001b[0m keeps a table together\n  expected 3 columns, got 2\n\n3 pass\n\u001b[31m1 fail\u001b[0m";

// `exitCode` other than 0 is a failure. Without output the line is plain.
export default function TerminalStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>How it ended</CardTitle>
        <CardDescription>
          A failed command opens by itself and shows its exit code. A command that wrote nothing is
          a plain line.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs text-muted-foreground">Succeeded</p>
          <Terminal command="bun test" exitCode={0} output={PASSED} />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-xs text-muted-foreground">Failed</p>
          <Terminal command="bun test" exitCode={1} output={FAILED} />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-xs text-muted-foreground">No output</p>
          <Terminal command="mkdir -p dist" exitCode={0} />
        </div>
        <div className="flex flex-col gap-0.5">
          <Terminal command="bun install" exitCode={0} title="Installed the packages" />
        </div>
      </CardContent>
    </Card>
  );
}
