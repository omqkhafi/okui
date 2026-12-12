import { SignaturePad } from "@/components/okui/signature-pad";

// A disabled pad is dimmed and cannot be focused. A read-only pad shows a signature that can't be
// changed. An invalid pad marks its edge and its description for a screen reader.
const signed = {
  strokes: [
    {
      color: "ink",
      min: 1.2,
      max: 3.8,
      points: Array.from(
        { length: 50 },
        (_, i) => [90 + i * 8, 150 + Math.sin(i / 5) * 30, i * 16, 0.5] as const,
      ),
    },
  ],
  height: 250,
};

export default function SignaturePadStatesExample() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <SignaturePad size="sm" disabled signer="Disabled" />
      <SignaturePad size="sm" readOnly defaultValue={signed} signer="Read-only" />
      <SignaturePad size="sm" invalid signer="Invalid" />
    </div>
  );
}
