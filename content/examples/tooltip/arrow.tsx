import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipArrowExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>Share</TooltipTrigger>
      <TooltipContent arrow>Anyone with the link can view</TooltipContent>
    </Tooltip>
  );
}
