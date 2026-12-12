import { TagInput } from "@/components/okui/tag-input";

const SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;

export default function TagInputSizesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      {SIZES.map((size) => (
        <TagInput
          key={size}
          size={size}
          aria-label={size}
          defaultValue={["حجم", "وسوم"]}
          fullWidth
        />
      ))}
    </div>
  );
}
