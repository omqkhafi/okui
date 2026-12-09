import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// A natively disabled button cannot be focused and may get no pointer events, so its tooltip would
// never show. `focusableWhenDisabled` keeps it in the tab order, and the tooltip says why.
export default function TooltipDisabledButtonExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button disabled focusableWhenDisabled />}>Publish</TooltipTrigger>
      <TooltipContent>Add a title to publish</TooltipContent>
    </Tooltip>
  );
}
