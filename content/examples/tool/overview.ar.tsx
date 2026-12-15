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
import { Tool, type ToolState } from "@/components/okui/tool";

const INPUT = { query: "سياسة الاسترجاع", limit: 2 };
const OUTPUT = [
  { title: "سياسة الاسترجاع", path: "help/refunds.md" },
  { title: "الإرجاع والاستبدال", path: "help/returns.md" },
];

// قل للسطر أين وصل الاستدعاء بـ `state`، وأعطه ما عندك: `input` أولًا ثم `output` أو `error`. لا يشغّل شيئًا.
export default function ToolOverviewExample() {
  const [state, setState] = useState<ToolState | undefined>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function run() {
    clearTimeout(timer.current);
    setState("pending");
    timer.current = setTimeout(() => {
      setState("running");
      timer.current = setTimeout(() => setState("done"), 2200);
    }, 700);
  }

  const busy = state === "pending" || state === "running";
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>استدعاء أداة</CardTitle>
        <CardDescription>
          شغّله: يُفتح السطر وهو يعمل ويُطوى حين ينتهي. وافتحه من جديد لتقرأ ما دخل وما عاد.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {state ? (
          <Tool
            name="search_help"
            state={state}
            description={state === "done" ? "0.4 ث" : undefined}
            input={state === "pending" ? undefined : INPUT}
            output={state === "done" ? OUTPUT : undefined}
          />
        ) : null}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={run} disabled={busy}>
          {busy ? "يشغّل…" : state ? "شغّل مجددًا" : "شغّل"}
        </Button>
      </CardFooter>
    </Card>
  );
}
