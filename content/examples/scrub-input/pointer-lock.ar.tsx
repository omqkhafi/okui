"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A mouse drag locks the pointer, so it can go past the edge of the screen with a stand-in cursor.
// `pointerLock={false}` leaves the pointer free: the drag follows it while it stays on the page.
export default function ScrubInputPointerLockExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="مقفل"
        aria-label="بقفل المؤشر"
        defaultValue={0}
        fullWidth
        onValueChange={outcome} // @outcome
      />
      <ScrubInput
        label="حر"
        aria-label="بلا قفل المؤشر"
        defaultValue={0}
        pointerLock={false}
        fullWidth
      />
    </div>
  );
}
