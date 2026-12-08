import { Badge } from "@/components/okui/badge";

export default function BadgeSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">افتراضية، 20 بكسل</Badge>
      <Badge variant="secondary" size="lg">
        كبيرة، 24 بكسل
      </Badge>
    </div>
  );
}
