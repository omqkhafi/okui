import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// `label` puts words in the line. The lines on each side are decorative and the words are text.
export default function SeparatorLabelExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button>الدخول بمفتاح المرور</Button>
      <Separator label="أو" />
      <Button variant="secondary">أرسل لي رابطًا بالبريد</Button>
    </div>
  );
}
