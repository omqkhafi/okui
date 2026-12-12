import { InlineEdit } from "@/components/okui/inline-edit";

const SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;

export default function InlineEditSizesExample() {
  return (
    <div className="flex flex-col items-start gap-2">
      {SIZES.map((size) => (
        <InlineEdit key={size} size={size} label={size} defaultValue="Atlas web app" />
      ))}
    </div>
  );
}
