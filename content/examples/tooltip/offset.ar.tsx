import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// `sideOffset` is the gap to the trigger, `alignOffset` shifts the tooltip along it, and
// `collisionPadding` is the room kept from the edges of the window. All three are in pixels.
export default function TooltipOffsetExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-10">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>مسافة افتراضية</TooltipTrigger>
        <TooltipContent side="bottom">4 بكسل عن الزر</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>مسافة أوسع</TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={16}>
          16 بكسل عن الزر
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>إزاحة على طول الزر</TooltipTrigger>
        <TooltipContent side="bottom" align="start" alignOffset={24}>
          24 بكسل على طول الزر
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
