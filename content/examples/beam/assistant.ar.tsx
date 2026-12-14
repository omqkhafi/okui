"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";

import { MessageIcon } from "@/lib/okui/icons/message";

// A halo around an icon says there is something to read, and leaves once it has been.
export default function BeamAssistantArExample() {
  const [open, setOpen] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الوارد</CardTitle>
        <CardDescription role="status">
          {open ? "ثلاث محادثات عن الإصدار، وواحدة تحتاج ردًا اليوم." : "لدى المساعد ملخص لك."}
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button
          size="icon-lg"
          variant="secondary"
          aria-label="اقرأ الملخص"
          aria-pressed={open}
          onClick={() => setOpen(!open)}
        >
          {open ? null : <Beam shape="outer" />}
          <Icon icon={MessageIcon} />
        </Button>
      </CardFooter>
    </Card>
  );
}
