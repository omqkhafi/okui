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
export default function BeamGenerateArExample() {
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
        <CardTitle>رسالة عميل</CardTitle>
        <CardDescription>هل يمكنني الانتقال إلى الخطة السنوية؟</CardDescription>
      </CardHeader>
      <CardContent>
        <p role="status" className="min-h-16 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
          {busy
            ? "يكتب الرد…"
            : drafted
              ? "نعم. افتح الفوترة واختر السنوية، ويُحتسب لك ما بقي من هذا الشهر."
              : "لا مسودة بعد."}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button size="lg" onClick={draft}>
          <Beam shape="small" active={busy} finish="wave" />
          <Icon icon={MagicWandIcon} />
          {busy ? "يكتب…" : "اكتب ردًا"}
        </Button>
      </CardFooter>
    </Card>
  );
}
