"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuInput,
  type TriggerDefinition,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

const commands = ["غياب", "تذكير", "بحث", "حالة"];

const channels = ["الإعلانات", "التصميم", "الهندسة", "عام", "الإطلاقات", "الدعم"];

// A loader is given the query and an AbortSignal. A newer query aborts the older load, so only the
// answer to the last one lands.
function searchChannels(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(channels.filter((channel) => channel.includes(query))),
      400,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// One field, three triggers: people after `@`, commands after `/` at the very start (a leading
// space escapes it), and channels from a loader after `#`.
const triggers: TriggerDefinition[] = [
  { char: "@", items: people },
  { char: "/", boundary: "start", items: commands },
  { char: "#", items: searchChannels },
];

export default function TriggerMenuTriggersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-triggers">الرسالة</Label>
      <TriggerMenu
        triggers={triggers}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-triggers" fullWidth placeholder="اكتب @ أو / أو #" />
      </TriggerMenu>
    </div>
  );
}
