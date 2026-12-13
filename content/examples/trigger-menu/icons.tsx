"use client";

import { Icon } from "@/components/okui/icon";
import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
} from "@/components/okui/trigger-menu";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { SearchIcon } from "@/lib/okui/icons/search";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Items with an icon are composed. The icon sits before the text and is skipped by screen readers,
// by filtering and by what is inserted. An icon that points a way, like reply, mirrors by itself
// in RTL text; the others stay as they are.
const commands = [
  { value: "reply", label: "reply", icon: ReplyIcon },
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
      <TriggerMenu
        triggers={[{ char: "/", boundary: "start", type: "command" }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput
          id="trigger-menu-icons"
          fullWidth
          placeholder="Type / to see the commands"
        />
        <TriggerMenuContent>
          <TriggerMenuList>
            {commands.map((command) => (
              <TriggerMenuItem key={command.value} value={command.value} label={command.label}>
                <TriggerMenuItemIcon>
                  <Icon icon={command.icon} />
                </TriggerMenuItemIcon>
                {command.label}
              </TriggerMenuItem>
            ))}
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  );
}
