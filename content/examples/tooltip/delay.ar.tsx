import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// 200 ms is the default. A longer delay is for a control people pass over on the way elsewhere.
export default function TooltipDelayExample() {
  return (
    <Tooltip delay={800}>
      <TooltipTrigger render={<Button variant="secondary" />}>بطيء</TooltipTrigger>
      <TooltipContent>ينتظر 800 مللي ثانية</TooltipContent>
    </Tooltip>
  );
}
