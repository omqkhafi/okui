import { Badge } from "@/components/okui/badge";

// Four heights: 16, 20, 24 and 28 px. `sm` is for counts and marks, `xl` for a badge that stands on
// its own beside a heading.
export default function BadgeSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary" size="sm">
        Small, 16 px
      </Badge>
      <Badge variant="secondary">Default, 20 px</Badge>
      <Badge variant="secondary" size="lg">
        Large, 24 px
      </Badge>
      <Badge variant="secondary" size="xl">
        Extra large, 28 px
      </Badge>
    </div>
  );
}
