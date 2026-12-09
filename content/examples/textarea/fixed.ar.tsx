import { Textarea } from "@/components/okui/textarea";

export default function TextareaFixedExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="ملاحظات"
        autoResize={false}
        rows={3}
        placeholder="عدد صفوف ثابت"
      />
    </div>
  );
}
