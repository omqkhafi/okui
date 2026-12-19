"use client";

import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { SearchIcon } from "@/lib/okui/icons/search";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// An item with an `icon` draws it before the text. Screen readers, filtering and the inserted
// text skip it. An icon that points a way, like reply, takes `mirror` so it flips in RTL text.
const commands = [
  { value: "reply", label: "reply", icon: ReplyIcon, mirror: true },
  { value: "remind", label: "remind", icon: ClockIcon },
  { value: "search", label: "search", icon: SearchIcon },
  { value: "share", label: "share", icon: ShareIcon },
  { value: "clear", label: "clear", icon: TrashIcon },
];

export default function TriggerMenuIconsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-icons">Message</Label>
      <Textarea
        id="trigger-menu-icons"
        fullWidth
        placeholder="Type / to see the commands"
        triggers={[{ char: "/", boundary: "start", type: "command", items: commands }]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
