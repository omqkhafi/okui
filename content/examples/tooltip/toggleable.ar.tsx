import { InformationCircleIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// A tap on a plain tooltip's trigger only presses it. `toggleable` makes a press open and close the
// tooltip, with a finger, a mouse or the keyboard, for a button whose only job is the tip.
export default function TooltipToggleableExample() {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span>التخزين</span>
      <Tooltip toggleable type="label">
        <TooltipTrigger render={<Button size="icon-sm" variant="ghost" />}>
          <Icon icon={InformationCircleIcon} />
        </TooltipTrigger>
        <TooltipContent>الملفات في سلة المحذوفات ما زالت تستهلك مساحة.</TooltipContent>
      </Tooltip>
    </div>
  );
}
