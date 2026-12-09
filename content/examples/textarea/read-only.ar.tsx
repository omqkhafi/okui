import { Textarea } from "@/components/okui/textarea";

export default function TextareaReadOnlyExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="الشروط"
        readOnly
        defaultValue="يمكنك تحديد هذا النص ونسخه، لكن لا يمكنك تغييره."
      />
    </div>
  );
}
