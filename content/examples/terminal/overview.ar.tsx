"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Terminal } from "@/components/okui/terminal";

const LINES = [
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
];

// مرّر `output` وهو يصل و`running` حتى ينتهي، ثم `exitCode`. وتبقى الألوان في المخرج (ANSI). ولا يُفتح شيء قبل أن يكتب الأمر.
export default function TerminalOverviewExample() {
  const [shown, setShown] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function run() {
    clearInterval(timer.current);
    setShown(0);
    let at = 0;
    timer.current = setInterval(() => {
      at += 1;
      setShown(at);
      if (at >= LINES.length) clearInterval(timer.current);
    }, 450);
  }

  const running = shown >= 0 && shown < LINES.length;
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>أمر يعمل</CardTitle>
        <CardDescription>
          شغّله: يُفتح السطر حين يصل أول مخرج، ويتبع النهاية وهي تكبر، ويُطوى حين ينتهي الأمر بنجاح.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {shown >= 0 ? (
          <Terminal
            command="bun test"
            running={running}
            exitCode={running ? undefined : 0}
            output={LINES.slice(0, shown).join("\n")}
          />
        ) : null}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={run} disabled={running}>
          {running ? "يعمل…" : shown < 0 ? "شغّل" : "شغّل مجددًا"}
        </Button>
      </CardFooter>
    </Card>
  );
}
