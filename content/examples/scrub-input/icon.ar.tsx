"use client";

import { Icon } from "@/components/okui/icon";
import { ScrubInput } from "@/components/okui/scrub-input";
import { ArrowUpDownIcon } from "@/lib/okui/icons/arrow-up-down";

// An icon is a handle too. It has no text to name the field, so the field takes an `aria-label`.
export default function ScrubInputIconExample() {
  return (
    <div className="w-40">
      <ScrubInput
        label={<Icon icon={ArrowUpDownIcon} />}
        aria-label="الارتفاع"
        defaultValue={132}
        min={0}
        unit="بكسل"
        fullWidth
      />
    </div>
  );
}
