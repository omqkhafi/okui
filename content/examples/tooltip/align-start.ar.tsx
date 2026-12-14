import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipAlignStartExample() {
  return (
    <div className="flex justify-center py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" className="w-40" />}>
          البداية
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start">
          يصطف مع الزر
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
