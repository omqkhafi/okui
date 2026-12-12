import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// One label for each kind of control. A text field, an email field, a text area and a checkbox
// are named the same way: with `htmlFor` and an `id`, or by wrapping the control.
export default function LabelOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-name">الاسم الكامل</Label>
        <Input
          onValueChange={(value) => outcome(value, "input")} // @outcome
          fullWidth
          id="overview-name"
          autoComplete="name"
          placeholder="سارة الأحمد"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-email">البريد الإلكتروني</Label>
        <Input
          onValueChange={(value) => outcome(value, "input 2")} // @outcome
          fullWidth
          id="overview-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="overview-note">ملاحظة للمندوب</Label>
        <Textarea
          onValueChange={(value) => outcome(value, "textarea")} // @outcome
          fullWidth
          id="overview-note"
          placeholder="اتركه عند الجار"
        />
      </div>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "updates")} // @outcome
          name="updates"
          defaultChecked
        />
        أرسل لي تحديثات الطلب
      </Label>
    </div>
  );
}
