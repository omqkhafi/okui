"use client";

import {
  ArrowTurnBackwardIcon,
  Clock01Icon,
  Delete02Icon,
  Search01Icon,
  Share01Icon,
} from "@hugeicons/core-free-icons";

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
import { useOutcome } from "@/docs/outcome"; // @outcome

// Items with an icon are composed. The icon sits before the text and is skipped by screen readers,
// by filtering and by what is inserted. An icon that points a way, like reply, takes `mirror` so
// it flips in RTL text; the others stay as they are.
const commands = [
  { value: "reply", label: "رد", icon: ArrowTurnBackwardIcon, mirror: true },
  { value: "remind", label: "تذكير", icon: Clock01Icon },
  { value: "search", label: "بحث", icon: Search01Icon },
  { value: "share", label: "مشاركة", icon: Share01Icon },
  { value: "clear", label: "مسح", icon: Delete02Icon },
];

export default function TriggerMenuIconsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-icons">الرسالة</Label>
      <TriggerMenu
        triggers={[{ char: "/", boundary: "start", type: "command" }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-icons" fullWidth placeholder="اكتب / لعرض الأوامر" />
        <TriggerMenuContent>
          <TriggerMenuList>
            {commands.map((command) => (
              <TriggerMenuItem key={command.value} value={command.value} label={command.label}>
                <TriggerMenuItemIcon mirror={command.mirror}>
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
