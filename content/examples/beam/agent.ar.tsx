"use client";

import { useEffect, useState } from "react";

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
import { AiSearchIcon } from "@/lib/okui/icons/ai-search";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { EditIcon } from "@/lib/okui/icons/edit";
import { FileIcon } from "@/lib/okui/icons/file";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { PauseIcon } from "@/lib/okui/icons/pause";

const STEPS = [
  { label: "يبحث في الملفات", icon: AiSearchIcon },
  { label: "يقرأ ثلاثة مستندات", icon: FileIcon },
  { label: "يكتب الرد", icon: EditIcon },
];

// The line sits on the step the agent is on, and one green turn says the whole job is done.
export default function BeamAgentArExample() {
  // -1 is idle, and STEPS.length is done.
  const [step, setStep] = useState(-1);
  const running = step >= 0 && step < STEPS.length;
  const done = step === STEPS.length;

  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const timer = setTimeout(() => setStep(step + 1), 1800);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <Card className="w-full max-w-sm">
      {done ? <Beam once tone="success" /> : null}
      <CardHeader>
        <CardTitle>الوكيل</CardTitle>
        <CardDescription role="status">
          {running ? STEPS[step]!.label : done ? "الرد جاهز." : "أجب عن سؤال العميل."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-2">
          {STEPS.map(({ label, icon }, index) => (
            <li
              key={label}
              className={`relative flex items-center gap-3 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 ${index > step ? "text-muted-foreground" : ""}`}
            >
              {running && index === step ? <Beam shape="line" /> : null}
              <Icon icon={icon} />
              <span className="flex-1">{label}</span>
              {index < step ? <Icon icon={CheckCircleIcon} className="text-success" /> : null}
            </li>
          ))}
        </ol>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant={running ? "ghost" : "default"} onClick={() => setStep(running ? -1 : 0)}>
          <Icon icon={running ? PauseIcon : MagicWandIcon} />
          {running ? "أوقف" : "شغّل الوكيل"}
        </Button>
      </CardFooter>
    </Card>
  );
}
