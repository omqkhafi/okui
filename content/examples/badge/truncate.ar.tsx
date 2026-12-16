import { Badge } from "@/components/okui/badge";

// `truncate` lets the label shrink to its container and end in an ellipsis. Give the badge a title
// so the whole text is still there for a pointer, and use `icon` rather than icons in the children.
export default function BadgeTruncateExample() {
  return (
    <div className="flex w-48 max-w-full flex-col gap-2 rounded-md border border-border p-2">
      <Badge
        truncate
        variant="secondary"
        size="lg"
        title="التخطيط الربعي والمالية والشؤون القانونية"
      >
        التخطيط الربعي والمالية والشؤون القانونية
      </Badge>
      <Badge truncate variant="secondary" title="قصيرة">
        قصيرة
      </Badge>
    </div>
  );
}
