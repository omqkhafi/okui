import { Button } from "@/components/okui/button";
import { ConfirmButton } from "@/components/okui/confirm-button";

// `reserve` holds the width of the question, so the buttons beside the control stay where they are.
// `fullWidth` fills the container, and the question shares that width.
export default function ConfirmButtonLayoutExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">افتراضيًا يتمدد ويدفع جاره.</p>
        <div className="flex items-center gap-2">
          <Button variant="secondary">مشاركة</Button>
          <ConfirmButton variant="secondary" label="حذف" prompt="حذفه؟" />
          <Button variant="secondary">تصدير</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">مع reserve لا يتحرك شيء.</p>
        <div className="flex items-center gap-2">
          <Button variant="secondary">مشاركة</Button>
          <ConfirmButton reserve variant="secondary" label="حذف" prompt="حذفه؟" />
          <Button variant="secondary">تصدير</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">مع fullWidth يملأ الحاوية.</p>
        <ConfirmButton fullWidth variant="destructive" label="حذف" prompt="حذفه؟" />
      </div>
    </div>
  );
}
