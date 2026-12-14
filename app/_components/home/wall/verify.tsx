// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeInput } from "@/components/okui/code-input";
import { Icon } from "@/components/okui/icon";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { ShieldLockIcon } from "@/lib/okui/icons/shield-lock";

import { wait, type SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Check your phone",
    description: "We sent a 6-digit code to the number ending in 4821.",
    code: "Verification code",
    any: "Any six digits work here.",
    done: "You're in",
    welcome: "This device stays signed in for 30 days.",
    again: "Start again",
  },
  ar: {
    title: "تفقّد هاتفك",
    description: "أرسلنا رمزًا من 6 أرقام إلى الرقم المنتهي بـ 4821.",
    code: "رمز التحقق",
    any: "أي ستة أرقام تصلح هنا.",
    done: "تم الدخول",
    welcome: "يبقى هذا الجهاز مسجَّلًا 30 يومًا.",
    again: "ابدأ من جديد",
  },
} as const;

export function VerifyScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [state, setState] = useState<"idle" | "checking" | "done">("idle");
  const [round, setRound] = useState(0);
  const check = async () => {
    setState("checking");
    await wait(1100);
    setState("done");
  };
  const done = state === "done";
  return (
    <Card>
      <CardHeader className="justify-items-center text-center">
        <span
          className={`mb-2 flex size-14 items-center justify-center rounded-full ${done ? "bg-success/15 text-success" : "bg-muted"}`}
        >
          <Icon icon={done ? ShieldCheckIcon : ShieldLockIcon} size={28} />
        </span>
        <CardTitle role="status">{done ? t.done : t.title}</CardTitle>
        <CardDescription>{done ? t.welcome : t.description}</CardDescription>
      </CardHeader>
      <CardContent className="scene-code flex flex-col items-center gap-3 px-3">
        <div dir="ltr">
          <CodeInput
            key={round}
            size="sm"
            aria-label={t.code}
            groups={[3, 3]}
            loading={state === "checking"}
            success={done}
            onComplete={check}
          />
        </div>
        {done ? (
          <Button
            variant="ghost"
            onClick={() => {
              setState("idle");
              setRound(round + 1);
            }}
          >
            {t.again}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">{t.any}</p>
        )}
      </CardContent>
    </Card>
  );
}
