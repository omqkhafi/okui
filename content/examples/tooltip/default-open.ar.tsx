import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// It starts open, and any press elsewhere or Escape closes it.
export default function TooltipDefaultOpenExample() {
  return (
    <div className="flex justify-center py-12">
      <Tooltip defaultOpen>
        <TooltipTrigger render={<Button variant="secondary" />}>مشاركة</TooltipTrigger>
        <TooltipContent side="bottom">يمكن لأي شخص لديه الرابط أن يطّلع عليه</TooltipContent>
      </Tooltip>
    </div>
  );
}
