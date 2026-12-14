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

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStateResultExample() {
  // Every second press fails, so both results can be seen.
  const presses = useRef(0);
  const [live, setLive] = useState(0);
  // Above zero the row is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function publish() {
    presses.current += 1;
    await wait(1200);
    if (presses.current % 2 === 0) throw new Error("offline");
    setLive((value) => value + 1);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Spring release notes</CardTitle>
        <CardDescription>The second press fails: press again to retry.</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-success/15" : "bg-muted/50"}`}
        >
          <span>{live ? `Live revision ${live}` : "Not published yet"}</span>
          {flash ? <span className="font-medium text-success">Published</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          loadingText="Publishing"
          successText="Published"
          errorText="Not published, try again"
          onClick={publish}
        >
          Publish post
        </Button>
      </CardFooter>
    </Card>
  );
}
