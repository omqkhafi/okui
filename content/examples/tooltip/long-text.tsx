import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// The width stops at 20rem and the text wraps. Past two lines, use a Popover.
export default function TooltipLongTextExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>Storage quota</TooltipTrigger>
      <TooltipContent>
        Your plan includes 15 GB, shared by every file you keep and every file in the trash. Files
        in the trash are removed after 30 days.
      </TooltipContent>
    </Tooltip>
  );
}
