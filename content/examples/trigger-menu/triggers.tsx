"use client";

import { Label } from "@/components/okui/label";
import { Textarea, type FieldTrigger } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

const commands = ["away", "remind", "search", "status"];

const channels = ["announcements", "design", "engineering", "general", "launches", "support"];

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
const triggers: FieldTrigger[] = [
  { char: "@", items: people },
  { char: "/", boundary: "start", items: commands },
  { char: "#", items: searchChannels },
];

export default function TriggerMenuTriggersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-triggers">Message</Label>
      <Textarea
        id="trigger-menu-triggers"
        fullWidth
        placeholder="Type @, / or #"
        triggers={triggers}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
