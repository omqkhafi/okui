import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// الافتراضي: كل نصف قطر يأتي من --ok-radius. One attribute on a wrapper changes the radius of everything inside it.
export default function FoundationRoundedShapeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div data-ok-shape="rounded" className="flex w-full max-w-sm flex-col gap-4">
      <Input
        onValueChange={(value) => outcome(value, "بحث")} // @outcome
        fullWidth
        aria-label="بحث"
        placeholder="بحث"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button>حفظ</Button>
        <Button variant="secondary">إلغاء</Button>
        <Badge variant="success">مدفوعة</Badge>
      </div>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
          defaultChecked
        />
        أبقني مسجّلًا
      </Label>
    </div>
  );
}
