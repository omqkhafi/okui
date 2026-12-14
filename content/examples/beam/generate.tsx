"use client";

import { useEffect, useRef, useState } from "react";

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
import { Icon } from "@/components/okui/icon";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";

// A small beam runs on the button itself, and ends in a wave when the draft is ready.
export default function BeamGenerateExample() {
  const [busy, setBusy] = useState(false);
  const [drafted, setDrafted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const draft = () => {
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      setDrafted(true);
    }, 3000);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Customer message</CardTitle>
        <CardDescription>Can I move to the yearly plan?</CardDescription>
      </CardHeader>
      <CardContent>
        <p role="status" className="min-h-16 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
          {busy
            ? "Writing a reply…"
            : drafted
              ? "Yes. Open Billing, choose Yearly, and the rest of this month is credited."
              : "No draft yet."}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button size="lg" onClick={draft}>
          <Beam shape="small" active={busy} finish="wave" />
          <Icon icon={MagicWandIcon} />
          {busy ? "Writing…" : "Draft a reply"}
        </Button>
      </CardFooter>
    </Card>
  );
}
