"use client";

import { useState } from "react";

import { SignaturePad } from "@/components/okui/signature-pad";

// `smoothing` (0 to 1) averages the path, `minWidth` and `maxWidth` set the nib in the pad's own
// units, and `fixedWidth` draws one width whatever the speed. A pen's pressure sets the width
// directly. The settings apply to the next stroke; the ones already drawn keep theirs.
export default function SignaturePadTuningExample() {
  const [smoothing, setSmoothing] = useState(0.5);
  return (
    <div className="flex w-full flex-col gap-3">
      <label className="flex items-center gap-3 text-sm">
        التمليس
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={smoothing}
          onChange={(event) => setSmoothing(Number(event.target.value))}
        />
      </label>
      <SignaturePad smoothing={smoothing} minWidth={0.8} maxWidth={5} size="sm" />
      <SignaturePad fixedWidth maxWidth={2.5} size="sm" signer="سماكة واحدة" />
    </div>
  );
}
