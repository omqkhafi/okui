import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

const shapes = ["sharp", "rounded"] as const;

// `data-ok-shape` on a container sets the radius of every tooltip that opens in it. A popup renders
// in place, so the container reaches it. Both are open here so you can compare them.
export default function TooltipPresetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-x-16 gap-y-4 px-6 pt-14 pb-2">
      {shapes.map((shape) => (
        <div key={shape} data-ok-shape={shape}>
          <Tooltip defaultOpen>
            <TooltipTrigger render={<Button variant="secondary" />}>{shape}</TooltipTrigger>
            <TooltipContent>Anyone with the link can view</TooltipContent>
          </Tooltip>
        </div>
      ))}
    </div>
  );
}
