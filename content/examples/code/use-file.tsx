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

const CODE = `import { Button } from "@/components/okui/button";

export function Save() {
  return <Button>Save changes</Button>;
}`;

export default function CodeUseFileExample() {
  const [shared, setShared] = useState(false);
  // Above zero the line is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Share this snippet</CardTitle>
        <CardDescription>Anyone with the link reads the code under its file name.</CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={CODE} filename="save.tsx" language="tsx" />
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <p
          role="status"
          className={`rounded-(--ok-radius-control) px-3 py-1.5 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash && shared ? "bg-success/15" : "text-muted-foreground"}`}
        >
          {shared ? "Link copied" : "Not shared yet"}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setShared(true);
            setFlash((count) => count + 1);
          }}
        >
          Copy link
        </Button>
      </CardFooter>
    </Card>
  );
}
