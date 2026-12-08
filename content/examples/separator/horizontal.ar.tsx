import { Separator } from "@/components/okui/separator";

export default function SeparatorHorizontalExample() {
  return (
    <div className="w-full max-w-sm text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">OKUI</p>
        <p className="text-muted-foreground">مكتبة واجهات لعائلة OK.</p>
      </div>
      <Separator className="my-4" />
      <p>عربية أولًا، مع دعم كامل لاتجاه اليمين إلى اليسار، وسمة فاتحة وداكنة.</p>
    </div>
  );
}
