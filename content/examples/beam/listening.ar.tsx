"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { MicIcon } from "@/lib/okui/icons/mic";
import { PauseIcon } from "@/lib/okui/icons/pause";

// It breathes only while the microphone is open.
export default function BeamListeningArExample() {
  const [open, setOpen] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ملاحظة صوتية</CardTitle>
        <CardDescription role="status">{open ? "يستمع…" : "الميكروفون مغلق."}</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button size="lg" variant="secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
          <Beam shape="small" motion="pulse" active={open} />
          <Icon icon={open ? PauseIcon : MicIcon} />
          {open ? "أوقف الاستماع" : "ابدأ الاستماع"}
        </Button>
      </CardFooter>
    </Card>
  );
}
