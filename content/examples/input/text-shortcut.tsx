import { Input } from "@/components/okui/input";

export default function InputTextShortcutExample() {
  return (
    <Input shortcut="mod+j" aria-label="Jump to field" placeholder="Press ⌘J or Ctrl J anywhere" />
  );
}
