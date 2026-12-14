import { Button } from "@/components/okui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/okui/tooltip";

// One provider near the root sets the delay of every tooltip below it. A prop on one Tooltip wins.
export default function TooltipProviderExample() {
  return (
    <TooltipProvider delay={600} closeDelay={100}>
      <div className="flex items-center gap-3">
        <Tooltip>
          <TooltipTrigger render={<Button variant="secondary" />}>من المزوّد</TooltipTrigger>
          <TooltipContent>يفتح بعد 600 مللي ثانية</TooltipContent>
        </Tooltip>
        <Tooltip delay={0}>
          <TooltipTrigger render={<Button variant="secondary" />}>تأخيره الخاص</TooltipTrigger>
          <TooltipContent>يفتح فورًا</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
