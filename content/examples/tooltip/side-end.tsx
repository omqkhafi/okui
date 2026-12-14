import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipSideEndExample() {
  return (
    <div className="flex justify-center px-24 py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Inline end</TooltipTrigger>
        <TooltipContent side="inline-end">Add to library</TooltipContent>
      </Tooltip>
    </div>
  );
}
