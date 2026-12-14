import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipSideBottomExample() {
  return (
    <div className="flex justify-center px-24 py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>أسفل</TooltipTrigger>
        <TooltipContent side="bottom">أضف إلى المكتبة</TooltipContent>
      </Tooltip>
    </div>
  );
}
