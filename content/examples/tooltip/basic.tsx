import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipBasicExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>Share</TooltipTrigger>
      <TooltipContent>Anyone with the link can view</TooltipContent>
    </Tooltip>
  );
}
