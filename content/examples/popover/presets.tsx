import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

const shapes = ["sharp", "rounded", "pill"] as const;

// `data-ok-shape` on a container sets the radius of every panel that opens in it. A popup renders in
// place, so the container reaches it. All three are open here so you can compare them.
export default function PopoverPresetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 px-2 pt-2 pb-44">
      {shapes.map((shape) => (
        <div key={shape} data-ok-shape={shape}>
          <Popover defaultOpen modal={false}>
            <PopoverTrigger render={<Button variant="outline" />}>{shape}</PopoverTrigger>
            <PopoverContent arrow className="w-52">
              <PopoverHeader>
                <PopoverTitle>Delivery window</PopoverTitle>
                <PopoverDescription>Arrives Tuesday.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  );
}
