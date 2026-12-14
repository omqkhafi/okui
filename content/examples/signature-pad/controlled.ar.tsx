"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { SignaturePad } from "@/components/okui/signature-pad";
import type { SignatureValue } from "@/components/okui/signature-pad";
import { useOutcome } from "@/docs/outcome"; // @outcome

// You own the signature: strokes, and optionally a saved picture or a typed name. Every change
// reaches `onValueChange` with its reason (`stroke`, `undo`, `redo`, `clear`, `typed`, `set`).
export default function SignaturePadControlledExample() {
  const [value, setValue] = useState<SignatureValue>({ strokes: [] });
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-3">
      <SignaturePad
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          outcome({ reason: details.reason, strokes: next.strokes.length }); // @outcome
        }}
      />
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">عدد الخطوط: {value.strokes.length}</span>
        <Button variant="secondary" size="sm" onClick={() => setValue({ strokes: [] })}>
          ابدأ من جديد
        </Button>
      </div>
    </div>
  );
}
