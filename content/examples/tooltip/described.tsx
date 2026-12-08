import { Delete02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// A button with its own name is described by the tooltip: the name is the text, the tooltip is the
// explanation, and a screen reader says the two once each.
export default function TooltipDescribedExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        <Icon icon={Delete02Icon} data-icon="inline-start" />
        Delete
      </TooltipTrigger>
      <TooltipContent>Removes the draft for good</TooltipContent>
    </Tooltip>
  );
}
