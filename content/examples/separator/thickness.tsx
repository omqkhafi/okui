import { Separator } from "@/components/okui/separator";

// `className` is merged last, so a class replaces the thickness or the color. A vertical line sets
// its width, a horizontal one its height.
export default function SeparatorThicknessExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 text-sm">
      <div className="flex flex-col gap-3">
        <p>1 px, the default</p>
        <Separator />
        <p>2 px</p>
        <Separator className="h-0.5" />
        <p>4 px, in the primary color</p>
        <Separator className="h-1 rounded-full bg-primary" />
      </div>
      <div className="flex h-6 items-center gap-4">
        <span>Day</span>
        <Separator orientation="vertical" className="w-0.5" />
        <span>Week</span>
        <Separator orientation="vertical" className="w-0.5 bg-primary" />
        <span>Month</span>
      </div>
    </div>
  );
}
