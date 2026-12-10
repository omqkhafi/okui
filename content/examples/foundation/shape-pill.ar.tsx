import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

// الأزرار والشارات مستديرة تمامًا، وللأسطح ضعف نصف القطر. One attribute on a wrapper changes the radius of everything inside it.
export default function FoundationPillShapeExample() {
  return (
    <div data-ok-shape="pill" className="flex w-full max-w-sm flex-col gap-4">
      <Input fullWidth aria-label="بحث" placeholder="بحث" />
      <div className="flex flex-wrap items-center gap-2">
        <Button>حفظ</Button>
        <Button variant="outline">إلغاء</Button>
        <Badge variant="success">مدفوعة</Badge>
      </div>
      <Label>
        <Checkbox defaultChecked />
        أبقني مسجّلًا
      </Label>
    </div>
  );
}
