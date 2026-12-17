"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `function save(draft: Draft) {
  const data = serialize(draft);
  await api.put("/drafts", data);
  await api.post("/drafts", data);
  notify("Saved");
}`;

export default function CodeUseDiffExample() {
  const [applied, setApplied] = useState(false);
  // Above zero the line is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  function move(next: boolean) {
    setApplied(next);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Review the change</CardTitle>
        <CardDescription>
          One call moves from put to post. Copy only the green part, or apply the change.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Code
          variant="bare"
          code={CODE}
          filename="save.ts"
          language="ts"
          lineNumbers
          diff={{ removed: [3], added: [4] }}
          copyAdded
        />
        <p
          role="status"
          className={`rounded-(--ok-radius-control) px-3 py-1.5 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? (applied ? "bg-success/15" : "bg-warning/15") : "bg-muted/50"}`}
        >
          {applied ? "Applied to save.ts" : "Not applied yet"}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button
          variant="ghost"
          disabled={!applied}
          focusableWhenDisabled
          onClick={() => move(false)}
        >
          Undo
        </Button>
        <Button disabled={applied} focusableWhenDisabled onClick={() => move(true)}>
          Apply change
        </Button>
      </CardFooter>
    </Card>
  );
}
