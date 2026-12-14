import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { SettingsIcon } from "@/lib/okui/icons/settings";

// `type="label"` makes the tooltip the button's name, so it is in the first HTML and the button
// needs no aria-label of its own.
export default function TooltipIconButtonExample() {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={<Button size="icon" variant="secondary" />}>
        <Icon icon={SettingsIcon} />
      </TooltipTrigger>
      <TooltipContent>الإعدادات</TooltipContent>
    </Tooltip>
  );
}
