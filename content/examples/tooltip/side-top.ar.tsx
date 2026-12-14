import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipSideTopExample() {
  return (
    <div className="flex justify-center px-24 py-12">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>أعلى</TooltipTrigger>
        <TooltipContent side="top">أضف إلى المكتبة</TooltipContent>
      </Tooltip>
    </div>
  );
}
