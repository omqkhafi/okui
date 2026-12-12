import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditNumeralsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit type="tel" numerals="arabic" label="الهاتف" defaultValue="0555 123 456" />
      <InlineEdit type="tel" numerals="latin" label="الهاتف" defaultValue="٠٥٥٥ ١٢٣ ٤٥٦" />
    </div>
  );
}
