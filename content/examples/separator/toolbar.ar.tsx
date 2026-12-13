import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// The line is as tall as the row: the row is as tall as its tallest item.
export default function SeparatorToolbarExample() {
  return (
    <div
      role="toolbar"
      aria-label="تحرير"
      className="flex items-center gap-1 rounded-xl border border-border p-1"
    >
      <Button variant="ghost" size="sm">
        قص
      </Button>
      <Button variant="ghost" size="sm">
        نسخ
      </Button>
      <Button variant="ghost" size="sm">
        لصق
      </Button>
      <Separator orientation="vertical" className="mx-1" />
      <Button variant="ghost" size="sm">
        تراجع
      </Button>
      <Button variant="ghost" size="sm">
        إعادة
      </Button>
    </div>
  );
}
