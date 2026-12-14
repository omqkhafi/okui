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
import { Input } from "@/components/okui/input";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseOverviewExample() {
  const [saved, setSaved] = useState("Design studio");
  const [draft, setDraft] = useState(saved);
  // Above zero the row is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function save() {
    await wait(1200);
    setSaved(draft);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Workspace name</CardTitle>
        <CardDescription>Everyone you invite will see this name.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Input
          className="w-full"
          aria-label="Workspace name"
          value={draft}
          onValueChange={(value) => setDraft(value)}
        />
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-warning/15" : "bg-muted/50"}`}
        >
          <span className="truncate">Invitation: join {saved}</span>
          {flash ? <span className="font-medium text-warning">Updated</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button
          variant="ghost"
          disabled={draft === saved}
          focusableWhenDisabled
          onClick={() => setDraft(saved)}
        >
          Cancel
        </Button>
        <Button loadingText="Saving" successText="Saved" onClick={save}>
          Save changes
        </Button>
      </CardFooter>
    </Card>
  );
}
