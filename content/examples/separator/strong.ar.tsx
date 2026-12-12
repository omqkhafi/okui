import { Separator } from "@/components/okui/separator";

export default function SeparatorStrongExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-sm">
      <p className="text-muted-foreground">الخط الافتراضي بلون الحافة.</p>
      <Separator />
      <p className="text-muted-foreground">الخط القوي يبرز على سطح مزدحم.</p>
      <Separator strong />
      <p className="text-muted-foreground">ويعمل مع الكلمات والأنماط أيضًا.</p>
      <Separator strong label="قسم" />
    </div>
  );
}
