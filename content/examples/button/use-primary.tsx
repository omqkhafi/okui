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

const STATUS = {
  draft: { text: "Draft, only you can read it", tint: "bg-muted/50" },
  later: { text: "Scheduled for tomorrow", tint: "bg-warning/15" },
  published: { text: "Published, everyone can read it", tint: "bg-success/15" },
};

export default function ButtonUsePrimaryExample() {
  const [status, setStatus] = useState<keyof typeof STATUS>("draft");
  // Above zero the row is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  function move(next: keyof typeof STATUS) {
    setStatus(next);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Spring release notes</CardTitle>
        <CardDescription>One primary action, and a quiet one beside it.</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className={`rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? STATUS[status].tint : "bg-muted/50"}`}
        >
          {STATUS[status].text}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost" onClick={() => move(status === "published" ? "draft" : "later")}>
          {status === "published" ? "Back to draft" : "Later"}
        </Button>
        <Button
          disabled={status === "published"}
          focusableWhenDisabled
          onClick={() => move("published")}
        >
          Publish article
        </Button>
      </CardFooter>
    </Card>
  );
}
