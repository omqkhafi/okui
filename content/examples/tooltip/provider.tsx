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
          <TooltipTrigger render={<Button variant="secondary" />}>From the provider</TooltipTrigger>
          <TooltipContent>Opens after 600 ms</TooltipContent>
        </Tooltip>
        <Tooltip delay={0}>
          <TooltipTrigger render={<Button variant="secondary" />}>Its own delay</TooltipTrigger>
          <TooltipContent>Opens at once</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
