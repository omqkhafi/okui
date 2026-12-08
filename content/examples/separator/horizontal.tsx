import { Separator } from "@/components/okui/separator";

export default function SeparatorHorizontalExample() {
  return (
    <div className="w-full max-w-sm text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">OKUI</p>
        <p className="text-muted-foreground">A UI library for the OK family.</p>
      </div>
      <Separator className="my-4" />
      <p>Arabic first, with full RTL support and a light and dark theme.</p>
    </div>
  );
}
