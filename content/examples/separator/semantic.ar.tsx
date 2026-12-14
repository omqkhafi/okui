import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// Both modes in one place. The "or" says the two ways are separate, so its lines are decorative,
// which is the default. The line between the sections says there is a boundary, so it is announced.
export default function SeparatorSemanticExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 text-sm">
      <div className="flex flex-col gap-3">
        <Button>الدخول بمفتاح المرور</Button>
        <div className="flex items-center gap-3 text-muted-foreground">
          <Separator />
          <span>أو</span>
          <Separator />
        </div>
        <Button variant="secondary">أرسل لي رابطًا بالبريد</Button>
      </div>
      <section aria-label="الخطة">
        <p className="font-medium">الخطة</p>
        <p className="text-muted-foreground">احترافية، تتجدد في 1 ديسمبر.</p>
        <Separator decorative={false} className="my-3" />
        <p className="font-medium">المقاعد</p>
        <p className="text-muted-foreground">8 من 10 مستخدمة.</p>
      </section>
    </div>
  );
}
