"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { MicIcon } from "@/lib/okui/icons/mic";
import { PauseIcon } from "@/lib/okui/icons/pause";

// It breathes only while the microphone is open.
export default function BeamListeningExample() {
  const [open, setOpen] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Voice note</CardTitle>
        <CardDescription role="status">
          {open ? "Listening…" : "The microphone is closed."}
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button size="lg" variant="secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
          <Beam shape="small" motion="pulse" active={open} />
          <Icon icon={open ? PauseIcon : MicIcon} />
          {open ? "Stop listening" : "Start listening"}
        </Button>
      </CardFooter>
    </Card>
  );
}
