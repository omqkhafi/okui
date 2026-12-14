import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipAlignEndExample() {
  return (
    <div className="flex justify-center py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" className="w-40" />}>
          End
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end">
          Lines up with the trigger
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
