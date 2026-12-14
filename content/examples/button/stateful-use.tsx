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

export default function ButtonStatefulUseExample() {
  const [name, setName] = useState("Sara Haddad");
  const [draft, setDraft] = useState(name);
  // Above zero the row is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function save() {
    await wait(1500);
    setName(draft);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Display name</CardTitle>
        <CardDescription>Change it, save, and watch the comment.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Input
          className="w-full"
          aria-label="Display name"
          value={draft}
          onValueChange={(value) => setDraft(value)}
        />
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-warning/15" : "bg-muted/50"}`}
        >
          <span className="truncate">
            <strong className="font-medium">{name}</strong>: Looks good to me.
          </span>
          {flash ? <span className="font-medium text-warning">Updated</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button loadingText="Saving" successText="Saved" onClick={save}>
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
