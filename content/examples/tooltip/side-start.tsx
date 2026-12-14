import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipSideStartExample() {
  return (
    <div className="flex justify-center px-24 py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Inline start</TooltipTrigger>
        <TooltipContent side="inline-start">Add to library</TooltipContent>
      </Tooltip>
    </div>
  );
}
