"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { CodeInput } from "@/components/okui/code-input";
import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Wave } from "@/components/okui/wave";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

// The last digit sends a green wave: no button has to be pressed for the screen to change.
export default function WaveCodeArExample() {
  const [code, setCode] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={signedIn ? "in" : "code"} type="center" tone="success">
        <div className="flex min-h-56 flex-col items-center justify-center gap-4 p-6 text-center">
          {signedIn ? (
            <>
              <span className="grid size-12 place-items-center rounded-full bg-success/15 text-success">
                <Icon icon={CheckCircleIcon} className="size-7" />
              </span>
              <p role="status" className="text-lg font-semibold">
                أهلًا بعودتك يا سارة
              </p>
              <Button
                variant="ghost"
                onClick={() => {
                  setCode("");
                  setSignedIn(false);
                }}
              >
                خروج
              </Button>
            </>
          ) : (
            <>
              <p className="text-muted-foreground">اكتب أي أربعة أرقام.</p>
              <Field>
                <FieldLabel>الرمز</FieldLabel>
                <CodeInput
                  length={4}
                  value={code}
                  onValueChange={setCode}
                  onComplete={() => {
                    // A moment to see the last digit land before the screen leaves.
                    timer.current = setTimeout(() => setSignedIn(true), 250);
                  }}
                />
              </Field>
            </>
          )}
        </div>
      </Wave>
    </Card>
  );
}
