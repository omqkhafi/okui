import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipSideBottomExample() {
  return (
    <div className="flex justify-center px-24 py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Bottom</TooltipTrigger>
        <TooltipContent side="bottom">Add to library</TooltipContent>
      </Tooltip>
    </div>
  );
}
