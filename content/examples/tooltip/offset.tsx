import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// `sideOffset` is the gap to the trigger, `alignOffset` shifts the tooltip along it, and
// `collisionPadding` is the room kept from the edges of the window. All three are in pixels.
export default function TooltipOffsetExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-10">
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Default gap</TooltipTrigger>
        <TooltipContent side="bottom">4 px from the button</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Wider gap</TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={16}>
          16 px from the button
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Shifted along</TooltipTrigger>
        <TooltipContent side="bottom" align="start" alignOffset={24}>
          24 px along the button
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
