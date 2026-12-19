"use client";

import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const channels = [
  "announcements",
  "design",
  "design-reviews",
  "engineering",
  "general",
  "launches",
  "support",
];

function searchChannels(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(channels.filter((channel) => channel.includes(query))),
      700,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// While a load runs the list is `aria-busy` and fades, and the last results stay until the next
// ones land. `empty` keeps the list open to say that nothing matches.
export default function TriggerMenuAsyncExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-async">Message</Label>
      <Textarea
        id="trigger-menu-async"
        fullWidth
        placeholder="Type # to link a channel"
        empty
        triggers={[{ char: "#", type: "channel", items: searchChannels }]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
