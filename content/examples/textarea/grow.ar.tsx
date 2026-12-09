import { Textarea } from "@/components/okui/textarea";

export default function TextareaGrowExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="ملاحظات"
        defaultValue={"السطر الأول\nالسطر الثاني\nالسطر الثالث\nالسطر الرابع\nالسطر الخامس"}
      />
    </div>
  );
}
