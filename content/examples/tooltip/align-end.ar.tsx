import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipAlignEndExample() {
  return (
    <div className="flex justify-center py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" className="w-40" />}>
          النهاية
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end">
          يصطف مع الزر
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
