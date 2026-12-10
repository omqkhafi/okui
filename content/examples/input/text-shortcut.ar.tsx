import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextShortcutExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      shortcut="mod+j"
      aria-label="انتقال إلى الحقل"
      placeholder="اضغط ⌘J أو Ctrl J في أي مكان"
    />
  );
}
