import { Badge } from "@/components/okui/badge";

export default function BadgeSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">Default, 20 px</Badge>
      <Badge variant="secondary" size="lg">
        Large, 24 px
      </Badge>
    </div>
  );
}
