import { Settings02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// `type="label"` makes the tooltip the button's name, so it is in the first HTML and the button
// needs no aria-label of its own.
export default function TooltipIconButtonExample() {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={<Button size="icon" variant="outline" />}>
        <Icon icon={Settings02Icon} />
      </TooltipTrigger>
      <TooltipContent>الإعدادات</TooltipContent>
    </Tooltip>
  );
}
