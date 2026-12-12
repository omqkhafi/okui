import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

const shapes = [
  { shape: "sharp", label: "حاد" },
  { shape: "rounded", label: "مستدير" },
  { shape: "pill", label: "حبّة" },
] as const;

// `data-ok-shape` on a container sets the radius of every tooltip that opens in it. A popup renders
// in place, so the container reaches it. All three are open here so you can compare them.
export default function TooltipPresetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-x-16 gap-y-4 px-6 pt-14 pb-2">
      {shapes.map(({ shape, label }) => (
        <div key={shape} data-ok-shape={shape}>
          <Tooltip defaultOpen>
            <TooltipTrigger render={<Button variant="outline" />}>{label}</TooltipTrigger>
            <TooltipContent>يمكن لأي شخص لديه الرابط أن يطّلع عليه</TooltipContent>
          </Tooltip>
        </div>
      ))}
    </div>
  );
}
