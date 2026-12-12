import { Separator } from "@/components/okui/separator";

export default function SeparatorVariantsExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5 text-sm">
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">متصل</span>
        <Separator />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">متقطع</span>
        <Separator variant="dashed" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">منقّط</span>
        <Separator variant="dotted" />
      </div>
      <div className="flex h-8 items-center gap-4">
        <span>يوميًا</span>
        <Separator orientation="vertical" variant="dashed" />
        <span>أسبوعيًا</span>
        <Separator orientation="vertical" variant="dotted" />
        <span>شهريًا</span>
      </div>
    </div>
  );
}
