import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { BellIcon } from "@/lib/okui/icons/bell";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { SettingsIcon } from "@/lib/okui/icons/settings";

const ACTIONS = [
  { label: "الإشعارات", icon: BellIcon },
  { label: "المساعدة", icon: HelpCircleIcon },
  { label: "الإعدادات", icon: SettingsIcon },
];

export default function ButtonIconTooltipExample() {
  return (
    <div className="flex items-center justify-center gap-2 py-8">
      {ACTIONS.map(({ label, icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger render={<Button size="icon" variant="secondary" aria-label={label} />}>
            <Icon icon={icon} />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
