import { Input } from "@/components/okui/input";

export default function InputTextShortcutExample() {
  return (
    <Input
      shortcut="mod+j"
      aria-label="انتقال إلى الحقل"
      placeholder="اضغط ⌘J أو Ctrl J في أي مكان"
    />
  );
}
