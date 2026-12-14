"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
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

// The light runs while the work does, then takes one turn in the result's color.
export default function BeamOverviewExample() {
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState(0);

  const generate = async () => {
    setBusy(true);
    await wait(4000);
    setBusy(false);
    setDrafts((count) => count + 1);
  };

  return (
    <Card className="w-full max-w-sm">
      <Beam active={busy} />
      {drafts > 0 && !busy ? <Beam key={drafts} once tone="success" /> : null}
      <CardHeader>
        <CardTitle>Release notes</CardTitle>
        <CardDescription>Written from 12 merged changes.</CardDescription>
      </CardHeader>
      <CardContent>
        <p role="status" className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
          {busy ? "Writing…" : drafts ? "The draft is ready" : "No draft yet"}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button disabled={busy} focusableWhenDisabled onClick={generate}>
          Generate
        </Button>
      </CardFooter>
    </Card>
  );
}
