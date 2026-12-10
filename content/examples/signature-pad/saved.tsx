"use client";

import { SignaturePad, parseSignature } from "@/components/okui/signature-pad";
import type { SignatureValue } from "@/components/okui/signature-pad";

// A stored signature is the JSON of its strokes (`controller.toJSON()` writes it). `parseSignature`
// reads it back and returns `null` for anything that is not one, so a bad record never reaches the
// pad. The strokes are in the pad's own 600-wide space, so they fit a pad of any size.
function sample(): string {
  const points = Array.from({ length: 70 }, (_, i) => {
    const t = i / 69;
    return [70 + t * 440, 150 + Math.sin(t * Math.PI * 5) * 34 * (1 - t * 0.5), i * 14, 0.5];
  });
  return JSON.stringify({
    strokes: [{ color: "ink", min: 1.2, max: 3.8, points }],
    height: 250,
  });
}

const saved: SignatureValue | null = parseSignature(sample());

export default function SignaturePadSavedExample() {
  return <SignaturePad defaultValue={saved ?? undefined} signer="Ada Lovelace" />;
}
