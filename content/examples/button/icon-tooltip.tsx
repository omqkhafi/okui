import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { SettingsIcon } from "@/lib/okui/icons/settings";

export default function ButtonIconTooltipExample() {
  return (
    <div className="flex justify-center py-8">
      <Tooltip>
        <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="Settings" />}>
          <Icon icon={SettingsIcon} />
        </TooltipTrigger>
        <TooltipContent>Settings</TooltipContent>
      </Tooltip>
    </div>
  );
}
