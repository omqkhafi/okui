import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// It starts open, and any press elsewhere or Escape closes it.
export default function TooltipDefaultOpenExample() {
  return (
    <div className="flex justify-center py-12">
      <Tooltip defaultOpen>
        <TooltipTrigger render={<Button variant="secondary" />}>Share</TooltipTrigger>
        <TooltipContent side="bottom">Anyone with the link can view</TooltipContent>
      </Tooltip>
    </div>
  );
}
