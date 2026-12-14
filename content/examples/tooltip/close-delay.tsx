import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// It stays 600 ms after the pointer leaves, and a pointer that moves onto the tooltip keeps it open.
export default function TooltipCloseDelayExample() {
  return (
    <Tooltip closeDelay={600}>
      <TooltipTrigger render={<Button variant="secondary" />}>Lingers</TooltipTrigger>
      <TooltipContent>Stays a little after you leave</TooltipContent>
    </Tooltip>
  );
}
