import { Badge } from "@/components/okui/badge";

// Four heights: 16, 20, 24 and 28 px. `sm` is for counts and marks, `xl` for a badge that stands on
// its own beside a heading.
export default function BadgeSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary" size="sm">
        صغيرة، 16 بكسل
      </Badge>
      <Badge variant="secondary">افتراضية، 20 بكسل</Badge>
      <Badge variant="secondary" size="lg">
        كبيرة، 24 بكسل
      </Badge>
      <Badge variant="secondary" size="xl">
        كبيرة جدًا، 28 بكسل
      </Badge>
    </div>
  );
}
