import { Badge } from "@/components/okui/badge";

export default function BadgeVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>افتراضية</Badge>
      <Badge variant="secondary">ثانوية</Badge>
      <Badge variant="destructive">حذف</Badge>
      <Badge variant="outline">بإطار</Badge>
      <Badge variant="ghost">بلا تعبئة</Badge>
      <Badge variant="link">رابط</Badge>
    </div>
  );
}
